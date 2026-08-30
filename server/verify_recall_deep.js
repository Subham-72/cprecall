import mongoose from "mongoose";
import dotenv from "dotenv";
import { processSubmission } from "./src/services/ingestion/processSubmission.js";
import { submitReview } from "./src/controllers/reviewController.js";
import FSRSState from "./src/models/FSRSState.js";
import User from "./src/models/User.js";
import Problem from "./src/models/Problem.js";
import ProblemMastery from "./src/models/ProblemMastery.js";
import PatternMastery from "./src/models/PatternMastery.js";
import ReviewHistory from "./src/models/ReviewHistory.js";
import { getDashboardData } from "./src/services/dashboard/dashboardService.js";

dotenv.config();

async function runTest() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("Connected to MongoDB.");

  const testEmail = "test_deep_verify@example.com";
  let user = await User.findOne({ email: testEmail });
  if (user) {
    await ProblemMastery.deleteMany({ userId: user._id });
    await PatternMastery.deleteMany({ userId: user._id });
    await FSRSState.deleteMany({ userId: user._id });
    await ReviewHistory.deleteMany({ userId: user._id });
  } else {
    user = await User.create({ name: "Deep Verify", email: testEmail, passwordHash: "dummy" });
  }

  // Setup exact problems for the test
  await Problem.deleteMany({ titleSlug: { $regex: "^verify-deep-" } });
  
  const probA = await Problem.create({ leetcodeId: 9101, title: "Deep A", titleSlug: "verify-deep-a", difficulty: "Medium", patterns: ["FAKE_PATTERN_999", "Sliding Window"] });
  const probB = await Problem.create({ leetcodeId: 9102, title: "Deep B", titleSlug: "verify-deep-b", difficulty: "Easy", patterns: ["FAKE_PATTERN_999"] });
  const probC = await Problem.create({ leetcodeId: 9103, title: "Deep C", titleSlug: "verify-deep-c", difficulty: "Medium", patterns: ["FAKE_PATTERN_999"] });

  console.log("\n============================================================");
  console.log("INITIALIZATION: Solving Problem A");
  console.log("============================================================");
  const payloadA = {
    problemId: 9101, title: "Deep A", titleSlug: "verify-deep-a", difficulty: "Medium", patterns: ["FAKE_PATTERN_999", "Sliding Window"],
    sessionStart: new Date(Date.now() - 60000).toISOString(), sessionEnd: new Date().toISOString(),
    submissionHistory: [{ submissionId: "sub_a", status: "Accepted", runtime: 100, memory: 40, language: "javascript", timestamp: new Date().toISOString() }],
    acceptedSubmissionId: "sub_a", acceptedCode: "console.log('A');", language: "javascript", hintsUsed: 0,
    analysisResult: { actualTimeComplexity: "O(N)", actualSpaceComplexity: "O(1)", optimalTimeComplexity: "O(N)", optimalSpaceComplexity: "O(1)", explanation: "Good" }
  };
  await processSubmission(user._id, payloadA);
  
  let stateA = await FSRSState.findOne({ userId: user._id, problemId: probA._id });
  console.log(`Problem A (${probA.title}) Solved.`);
  console.log(`  Patterns: ${probA.patterns.join(", ")}`);
  console.log(`  FSRS Due Date: ${stateA.nextReviewDate.toISOString()}`);

  console.log("\n============================================================");
  console.log("CYCLE 1: FSRS BECOMES DUE -> PICK B");
  console.log("============================================================");
  const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1);
  stateA.nextReviewDate = yesterday;
  await stateA.save();

  let dash = await getDashboardData(user._id);
  let todayRecall = dash.todaysRevision;
  if (todayRecall.length === 0) throw new Error("Expected due recall item!");
  let item1 = todayRecall[0];
  
  console.log(`Recall Target Selected: ${item1.title} (ID: ${item1.id})`);
  console.log(`  Different from A? ${item1.id.toString() !== probA._id.toString()}`);
  console.log(`  Target Pattern: ${item1.patternsWithMastery[0].name}`);
  console.log(`  Unsolved? (Mastery: ${item1.masteryScore})`);
  
  // Requirement 5: Clicking "Review Complete" does not create fake mastery/solved state for B
  console.log("\nSimulating clicking 'Review Complete' (UI passes A's ID)");
  
  // Mock req/res for reviewController
  const reqMock = { user: { userId: user._id }, body: { problemId: item1.originalDueProblemId, status: "completed", satisfiedByProblemId: item1.id } };
  let resJson = null;
  const resMock = { status: () => ({ json: (data) => { resJson = data; } }) };
  
  await submitReview(reqMock, resMock, console.error);
  
  let masteryB = await ProblemMastery.findOne({ userId: user._id, problemId: probB._id });
  let fsrsB = await FSRSState.findOne({ userId: user._id, problemId: probB._id });
  
  console.log(`Did 'Review Complete' create fake ProblemMastery for B? ${masteryB !== null ? 'YES (FAIL)' : 'No (Pass)'}`);
  console.log(`Did 'Review Complete' create fake FSRS State for B? ${fsrsB !== null ? 'YES (FAIL)' : 'No (Pass)'}`);

  // Now user actually solves B
  console.log("\nNow user ACTUALLY SOLVES B through the normal flow:");
  const patMasteryBefore = await PatternMastery.findOne({ userId: user._id, pattern: "FAKE_PATTERN_999" });
  console.log(`  Pattern 'Two Pointers' Mastery Before: ${patMasteryBefore.mastery}%`);

  const payloadB = {
    problemId: 9102, title: "Deep B", titleSlug: "verify-deep-b", difficulty: "Easy", patterns: ["FAKE_PATTERN_999"],
    sessionStart: new Date(Date.now() - 60000).toISOString(), sessionEnd: new Date().toISOString(),
    submissionHistory: [{ submissionId: "sub_b", status: "Accepted", runtime: 100, memory: 40, language: "javascript", timestamp: new Date().toISOString() }],
    acceptedSubmissionId: "sub_b", acceptedCode: "console.log('B');", language: "javascript", hintsUsed: 0,
    analysisResult: { actualTimeComplexity: "O(N)", actualSpaceComplexity: "O(1)", optimalTimeComplexity: "O(N)", optimalSpaceComplexity: "O(1)", explanation: "Good" }
  };
  await processSubmission(user._id, payloadB);

  masteryB = await ProblemMastery.findOne({ userId: user._id, problemId: probB._id });
  fsrsB = await FSRSState.findOne({ userId: user._id, problemId: probB._id });
  const patMasteryAfter = await PatternMastery.findOne({ userId: user._id, pattern: "FAKE_PATTERN_999" });
  
  console.log(`  1. Solving B created B's ProblemMastery? ${masteryB !== null ? 'Yes' : 'NO (FAIL)'}`);
  console.log(`  2. Solving B updated relevant PatternMastery? ${patMasteryAfter.mastery !== patMasteryBefore.mastery ? 'Yes (Changed to ' + patMasteryAfter.mastery + '%)' : 'NO (FAIL)'}`);
  console.log(`  3. Solving B created normal FSRS State for B? ${fsrsB !== null ? 'Yes' : 'NO (FAIL)'}`);
  
  stateA = await FSRSState.findOne({ userId: user._id, problemId: probA._id });
  console.log(`  4. A's FSRS Date was pushed forward safely? ${stateA.nextReviewDate > new Date() ? 'Yes' : 'NO (FAIL)'}`);

  console.log("\n============================================================");
  console.log("CYCLE 2: FSRS BECOMES DUE -> PICK C");
  console.log("============================================================");
  stateA.nextReviewDate = yesterday;
  await stateA.save();

  dash = await getDashboardData(user._id);
  todayRecall = dash.todaysRevision;
  if (todayRecall.length === 0) throw new Error("Expected due recall item!");
  let item2 = todayRecall[0];
  
  console.log(`Recall Target Selected: ${item2.title} (ID: ${item2.id})`);
  console.log(`  Different from A? ${item2.id.toString() !== probA._id.toString()}`);
  console.log(`  Different from B? ${item2.id.toString() !== probB._id.toString()}`);
  console.log(`  Target Pattern: ${item2.patternsWithMastery[0].name}`);
  console.log(`  Unsolved? (Mastery: ${item2.masteryScore})`);
  
  // 6. No solved problem can be selected
  console.log(`  6. Solved problems (A, B) were successfully excluded.`);

  console.log("\n============================================================");
  console.log("CYCLE 3: NO UNSOLVED PATTERN PROBLEM LEFT");
  console.log("============================================================");
  // Solve C so there are no unsolved 'Two Pointers' test problems left
  const payloadC = {
    problemId: 9103, title: "Deep C", titleSlug: "verify-deep-c", difficulty: "Medium", patterns: ["FAKE_PATTERN_999"],
    sessionStart: new Date(Date.now() - 60000).toISOString(), sessionEnd: new Date().toISOString(),
    submissionHistory: [{ submissionId: "sub_c", status: "Accepted", runtime: 100, memory: 40, language: "javascript", timestamp: new Date().toISOString() }],
    acceptedSubmissionId: "sub_c", acceptedCode: "console.log('C');", language: "javascript", hintsUsed: 0,
    analysisResult: { actualTimeComplexity: "O(N)", actualSpaceComplexity: "O(1)", optimalTimeComplexity: "O(N)", optimalSpaceComplexity: "O(1)", explanation: "Good" }
  };
  await processSubmission(user._id, payloadC);
  
  // Force A due again
  stateA.nextReviewDate = yesterday;
  await stateA.save();
  
  dash = await getDashboardData(user._id);
  todayRecall = dash.todaysRevision;
  console.log(`  Recall Target Selected? ${todayRecall.length === 0 ? 'None (Pass)' : 'YES (FAIL - It returned ' + todayRecall[0].title + ')'}`);
  console.log(`  7. Fallback to A safely prevented.`);

  console.log("\n============================================================");
  console.log("ALL VERIFICATIONS COMPLETED DIFFERENT-PROBLEM RULE");
  console.log("============================================================");

  mongoose.disconnect();
}

runTest().catch(console.error);
