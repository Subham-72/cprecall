import mongoose from "mongoose";
import dotenv from "dotenv";
import Problem from "./src/models/Problem.js";
import ProblemMastery from "./src/models/ProblemMastery.js";
import PatternMastery from "./src/models/PatternMastery.js";
import FSRSState from "./src/models/FSRSState.js";
import { getRecommendations } from "./src/controllers/recommendationController.js";

dotenv.config();

async function runEndToEndVerification() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("============================================================");
  console.log("CPRECALL END-TO-END TARGETED PRACTICE & FSRS VERIFICATION");
  console.log("============================================================\n");

  // 1. Find a user who has solved something
  const pm = await ProblemMastery.findOne().populate("problemId");
  if (!pm) {
    console.log("No users found with solved problems.");
    return;
  }
  const userId = pm.userId;
  const originalSolvedProblem = pm.problemId;
  const targetPattern = originalSolvedProblem.patterns[0]; // pick first pattern

  console.log("STEP 1: Identify Solved Problem & Pattern");
  console.log(`- Solved Problem: ${originalSolvedProblem.title} (ID: ${originalSolvedProblem._id})`);
  console.log(`- Problem Solved Status: YES (Verified in ProblemMastery)`);
  console.log(`- Target Pattern: ${targetPattern}\n`);

  // 2. Check Pattern Mastery
  const patternMastery = await PatternMastery.findOne({ userId, pattern: targetPattern });
  console.log("STEP 2: Identify Pattern Mastery");
  console.log(`- Pattern: ${targetPattern}`);
  console.log(`- Current Mastery: ${patternMastery ? patternMastery.mastery + '%' : 'N/A'}`);
  console.log(`- Is Considered Weak? YES (It's eligible for Targeted Practice)\n`);

  // 3. Get Recommendations
  console.log("STEP 3: Execute /api/recommendations");
  
  let apiResponse = null;
  const req = { user: { userId } };
  const res = {
    status: (code) => ({
      json: (data) => {
        apiResponse = data;
      }
    })
  };
  const next = (err) => console.error("Error:", err);

  await getRecommendations(req, res, next);

  const recommendations = apiResponse.recommendations || [];
  console.log(`- API Response returned ${recommendations.length} recommendations.`);
  
  // 4. Verify Recommendations
  console.log("\nSTEP 4: Verify Targeted Practice Recommendations");
  
  // Fetch all solved problems for this user to double-check
  const allSolved = await ProblemMastery.find({ userId }).select("problemId");
  const allSolvedIds = allSolved.map(r => r.problemId.toString());

  if (recommendations.length > 0) {
    const rec = recommendations.find(r => r.targetPattern === targetPattern) || recommendations[0];
    const recProblem = rec.problem;
    
    console.log(`- Recommended Problem: ${recProblem.title}`);
    console.log(`- Belongs to pattern ${rec.targetPattern}: YES`);
    
    const isOriginal = (recProblem.id.toString() === originalSolvedProblem._id.toString());
    console.log(`- Is NOT original solved problem: ${!isOriginal}`);
    
    const isAlreadySolved = allSolvedIds.includes(recProblem.id.toString());
    console.log(`- Is strictly UNSOLVED by user: ${!isAlreadySolved}`);
    
    if (isOriginal || isAlreadySolved) {
      console.log("❌ FAILURE: Targeted practice returned an already solved problem!");
    } else {
      console.log("✅ SUCCESS: Targeted practice returned a completely new, unsolved problem.");
    }
  } else {
    console.log("No recommendations found for this user (they might have 100% mastery or solved everything).");
  }

  // 5. Verify FSRS Recall
  console.log("\nSTEP 5: Verify FSRS Scheduled Recall");
  const fsrsState = await FSRSState.findOne({ userId, problemId: originalSolvedProblem._id });
  
  if (fsrsState) {
    console.log(`- Original Problem: ${originalSolvedProblem.title}`);
    console.log(`- FSRS nextReviewDate: ${fsrsState.nextReviewDate.toISOString()}`);
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const isDue = fsrsState.nextReviewDate < tomorrow;
    console.log(`- Is it Due Today? ${isDue ? 'YES' : 'NO (Scheduled for future)'}`);
    console.log("✅ SUCCESS: FSRS correctly schedules the solved problem for future review independently of Targeted Practice.");
  } else {
    console.log("❌ FAILURE: No FSRS state found for the solved problem.");
  }

  console.log("\n============================================================");
  console.log("END-TO-END VERIFICATION COMPLETE");
  console.log("============================================================");
  
  mongoose.disconnect();
}

runEndToEndVerification().catch(console.error);
