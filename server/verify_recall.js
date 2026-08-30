import mongoose from "mongoose";
import dotenv from "dotenv";
import { processSubmission } from "./src/services/ingestion/processSubmission.js";
import FSRSState from "./src/models/FSRSState.js";
import User from "./src/models/User.js";
import Problem from "./src/models/Problem.js";
import ProblemMastery from "./src/models/ProblemMastery.js";
import PatternMastery from "./src/models/PatternMastery.js";
import ReviewHistory from "./src/models/ReviewHistory.js";
import { getDashboardData } from "./src/services/dashboard/dashboardService.js";
import { updateAfterReview } from "./src/services/fsrs/scheduler.js";

dotenv.config();

async function runTest() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("Connected to MongoDB.");

  // Clear previous test data
  const testEmail = "test_end_to_end@example.com";
  let user = await User.findOne({ email: testEmail });
  if (user) {
    await ProblemMastery.deleteMany({ userId: user._id });
    await PatternMastery.deleteMany({ userId: user._id });
    await FSRSState.deleteMany({ userId: user._id });
    await ReviewHistory.deleteMany({ userId: user._id });
  } else {
    user = await User.create({
      name: "Test E2E User",
      email: testEmail,
      passwordHash: "dummy",
    });
  }

  // Create problems
  await Problem.deleteMany({ titleSlug: { $regex: "^verify-test-" } });
  
  const probA = await Problem.create({ leetcodeId: 9001, title: "Test A", titleSlug: "verify-test-a", difficulty: "Easy", patterns: ["Binary Search"] });
  const probB = await Problem.create({ leetcodeId: 9002, title: "Test B", titleSlug: "verify-test-b", difficulty: "Easy", patterns: ["Binary Search"] });
  const probC = await Problem.create({ leetcodeId: 9003, title: "Test C", titleSlug: "verify-test-c", difficulty: "Easy", patterns: ["Binary Search"] });

  console.log("\n============================================================");
  console.log("TEST 1 - INITIAL SOLVE");
  console.log("============================================================");
  const payloadA = {
    problemId: 9001, title: "Test A", titleSlug: "verify-test-a", difficulty: "Easy", patterns: ["Binary Search"],
    sessionStart: new Date(Date.now() - 60000).toISOString(), sessionEnd: new Date().toISOString(),
    submissionHistory: [{ submissionId: "sub_a", status: "Accepted", runtime: 100, memory: 40, language: "javascript", timestamp: new Date().toISOString() }],
    acceptedSubmissionId: "sub_a", acceptedCode: "console.log('A');", language: "javascript", hintsUsed: 0,
    analysisResult: { actualTimeComplexity: "O(log N)", actualSpaceComplexity: "O(1)", optimalTimeComplexity: "O(log N)", optimalSpaceComplexity: "O(1)", explanation: "Good" }
  };
  await processSubmission(user._id, payloadA);
  
  let stateA = await FSRSState.findOne({ userId: user._id, problemId: probA._id });
  console.log(`Problem A solved. FSRS Next Review: ${stateA.nextReviewDate.toISOString()}`);

  console.log("\n============================================================");
  console.log("TEST 2 - RECALL BECOMES DUE");
  console.log("============================================================");
  const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1);
  stateA.nextReviewDate = yesterday;
  await stateA.save();
  console.log(`Time traveled A's nextReviewDate to yesterday.`);

  console.log("\n============================================================");
  console.log("TEST 3 - DIFFERENT PROBLEM SELECTION");
  console.log("============================================================");
  let dash = await getDashboardData(user._id);
  let todayRecall = dash.todaysRevision;
  
  if (todayRecall.length === 0) throw new Error("Expected due recall item, got none.");
  let recallItem1 = todayRecall[0];
  
  console.log(`Selected recall item: ${recallItem1.title} (ID: ${recallItem1.id})`);
  console.log(`Expected it NOT to be Problem A (${probA.title})`);
  if (recallItem1.id.toString() === probA._id.toString()) throw new Error("Failed: Selected Problem A!");
  console.log(`Expected it to be unsolved (Mastery: ${recallItem1.masteryScore})`);
  if (recallItem1.masteryScore !== 0) throw new Error("Failed: Selected problem is already solved!");
  console.log(`Expected it to have originalDueProblemId pointing to A`);
  if (recallItem1.originalDueProblemId.toString() !== probA._id.toString()) throw new Error("Failed: originalDueProblemId mismatch");
  console.log("TEST 3 PASSED.");

  console.log("\n============================================================");
  console.log("TEST 4 - SOLVE RECALL TARGET");
  console.log("============================================================");
  // User solves B
  const payloadB = {
    problemId: 9002, title: "Test B", titleSlug: "verify-test-b", difficulty: "Easy", patterns: ["Binary Search"],
    sessionStart: new Date(Date.now() - 60000).toISOString(), sessionEnd: new Date().toISOString(),
    submissionHistory: [{ submissionId: "sub_b", status: "Accepted", runtime: 100, memory: 40, language: "javascript", timestamp: new Date().toISOString() }],
    acceptedSubmissionId: "sub_b", acceptedCode: "console.log('B');", language: "javascript", hintsUsed: 0,
    analysisResult: { actualTimeComplexity: "O(log N)", actualSpaceComplexity: "O(1)", optimalTimeComplexity: "O(log N)", optimalSpaceComplexity: "O(1)", explanation: "Good" }
  };
  await processSubmission(user._id, payloadB);
  
  // And the UI sends Review Complete for A!
  await updateAfterReview(user._id, probA._id, "completed");
  
  stateA = await FSRSState.findOne({ userId: user._id, problemId: probA._id });
  let stateB = await FSRSState.findOne({ userId: user._id, problemId: probB._id });
  
  console.log(`Problem B solved. B's FSRS Next Review: ${stateB.nextReviewDate.toISOString()}`);
  console.log(`Problem A marked review complete. A's FSRS Next Review is now: ${stateA.nextReviewDate.toISOString()}`);
  
  if (stateA.nextReviewDate <= new Date()) throw new Error("Problem A's FSRS state did not push forward!");
  console.log("TEST 4 PASSED.");

  console.log("\n============================================================");
  console.log("TEST 5 - SECOND RECALL CYCLE");
  console.log("============================================================");
  // Time travel A AGAIN
  stateA.nextReviewDate = yesterday;
  await stateA.save();
  console.log(`Time traveled A's nextReviewDate to yesterday AGAIN.`);
  
  dash = await getDashboardData(user._id);
  todayRecall = dash.todaysRevision;
  if (todayRecall.length === 0) throw new Error("Expected due recall item, got none.");
  let recallItem2 = todayRecall[0];
  
  console.log(`Selected second recall item: ${recallItem2.title} (ID: ${recallItem2.id})`);
  console.log(`Expected it NOT to be Problem A (${probA.title}) or Problem B (${probB.title})`);
  
  if (recallItem2.id.toString() === probA._id.toString()) throw new Error("Failed: Selected Problem A again!");
  if (recallItem2.id.toString() === probB._id.toString()) throw new Error("Failed: Selected Problem B again!");
  console.log("TEST 5 PASSED.");
  
  console.log("\n============================================================");
  console.log("ALL TESTS COMPLETED SUCCESSFULLY");
  console.log("============================================================");
  mongoose.disconnect();
}

runTest().catch(console.error);
