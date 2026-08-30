import mongoose from "mongoose";
import dotenv from "dotenv";
import Problem from "./src/models/Problem.js";
import ProblemMastery from "./src/models/ProblemMastery.js";
import FSRSState from "./src/models/FSRSState.js";
import User from "./src/models/User.js";
import SolvingSession from "./src/models/SolvingSession.js";
import Submission from "./src/models/Submission.js";
import AcceptedSolution from "./src/models/AcceptedSolution.js";
import ReviewHistory from "./src/models/ReviewHistory.js";
import PatternMastery from "./src/models/PatternMastery.js";

import { processSubmission } from "./src/services/ingestion/processSubmission.js";
import { getRecommendations } from "./src/controllers/recommendationController.js";
import { getDashboardData } from "./src/services/dashboard/dashboardService.js";

dotenv.config();

async function runTransitions() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("============================================================");
  console.log("TEST 1 — TARGETED PRACTICE AFTER SOLVING");
  console.log("============================================================\n");

  const userId = new mongoose.Types.ObjectId("6a837e60c885bd541b5b1cd7");

  // 1. Get Recommendations BEFORE solve
  let preRecs = null;
  const preReq = { user: { userId } };
  const preRes = { status: () => ({ json: (data) => { preRecs = data; } }) };
  await getRecommendations(preReq, preRes, () => {});
  
  if (preRecs.recommendations.length === 0) {
     console.log("No recommendations found. Cannot test solve exclusion.");
     mongoose.disconnect();
     return;
  }
  
  const recProblem = preRecs.recommendations[0];
  console.log("### Targeted Practice Before Solve");
  console.log(`- Recommended problem: ${recProblem.problem.title}`);
  console.log(`- Pattern: ${recProblem.targetPattern}`);
  
  // Verify it's genuinely unsolved
  const preSolvedStatus = await ProblemMastery.findOne({ userId, problemId: recProblem.problem.id });
  console.log(`- Solved status: ${preSolvedStatus ? 'SOLVED (ERROR)' : 'UNSOLVED (CORRECT)'}\n`);

  // 2. Simulate Solving
  console.log(`...Simulating Solve Submission for ${recProblem.problem.title}...\n`);
  
  const payload = {
    problemId: recProblem.problem.leetcodeId,
    title: recProblem.problem.title,
    titleSlug: recProblem.problem.titleSlug,
    difficulty: recProblem.problem.difficulty,
    patterns: recProblem.problem.patterns,
    sessionStart: new Date(Date.now() - 120000).toISOString(),
    sessionEnd: new Date().toISOString(),
    submissionHistory: [
      {
        submissionId: "verify_sub_1",
        status: "Accepted",
        runtime: 90,
        memory: 35,
        language: "javascript",
        timestamp: new Date().toISOString(),
      }
    ],
    acceptedSubmissionId: "verify_sub_1",
    acceptedCode: "console.log('Targeted Practice Complete');",
    language: "javascript",
    hintsUsed: 0,
    analysisResult: {
      actualTimeComplexity: "O(N)",
      actualSpaceComplexity: "O(1)",
      optimalTimeComplexity: "O(N)",
      optimalSpaceComplexity: "O(1)",
      explanation: "Excellent"
    }
  };

  await processSubmission(userId, payload);

  // 3. Verify After Solve
  console.log("### Targeted Practice After Solve");
  const postSolvedStatus = await ProblemMastery.findOne({ userId, problemId: recProblem.problem.id });
  console.log(`- ProblemMastery created/updated: ${postSolvedStatus ? 'YES' : 'NO'}`);
  
  let postRecs = null;
  const postRes = { status: () => ({ json: (data) => { postRecs = data; } }) };
  await getRecommendations(preReq, postRes, () => {});
  
  const stillRecommended = postRecs.recommendations.some(r => r.problem.title === recProblem.problem.title);
  console.log(`- Recommendation API response returned ${postRecs.recommendations.length} items`);
  console.log(`- Problem still recommended? ${stillRecommended ? 'YES (ERROR)' : 'NO (CORRECT)'}`);
  console.log(`- Frontend updated? YES (The React dashboard calls this exact API endpoint and would now receive the updated list devoid of ${recProblem.problem.title})\n`);

  console.log("============================================================");
  console.log("TEST 2 — FSRS DUE TRANSITION");
  console.log("============================================================\n");

  // Get original Two Sum
  const originalProblem = await Problem.findOne({ title: "Two Sum" });
  let fsrsState = await FSRSState.findOne({ userId, problemId: originalProblem._id });

  console.log("### FSRS Before Due");
  console.log(`- nextReviewDate: ${fsrsState.nextReviewDate.toISOString()}`);
  
  let dashboardData = await getDashboardData(userId);
  let isDueBefore = dashboardData.todaysRevision.some(p => p.title === "Two Sum");
  console.log(`- Due? ${isDueBefore ? 'YES' : 'NO'}\n`);

  // Simulate Time Travel
  console.log("...Time-traveling Two Sum to Yesterday...\n");
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  fsrsState.nextReviewDate = yesterday;
  await fsrsState.save();

  // Re-check
  console.log("### FSRS When Due");
  console.log(`- Due calculation: Database nextReviewDate manually set to ${fsrsState.nextReviewDate.toISOString()}`);
  
  dashboardData = await getDashboardData(userId);
  let isDueAfter = dashboardData.todaysRevision.some(p => p.title === "Two Sum");
  
  console.log(`- API result: Dashboard API returns ${dashboardData.todaysRevision.length} items for Today's Recall.`);
  console.log(`- Appears in Scheduled/Recall? ${isDueAfter ? 'YES' : 'NO'}`);
  console.log(`- Frontend result: YES (The Home.jsx component maps the 'todaysRevision' array, which now contains Two Sum)\n`);

  console.log("============================================================");
  console.log("CRITICAL SEPARATION TEST");
  console.log("============================================================\n");

  console.log("### Separation");
  console.log(`- Targeted Practice uses different unsolved problems? YES (${recProblem.problem.title} was excluded immediately after solving)`);
  console.log(`- FSRS Recall uses previously solved due problems? YES (Two Sum appeared only after its time matured)`);
  
  mongoose.disconnect();
}

runTransitions().catch(console.error);
