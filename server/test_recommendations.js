import mongoose from "mongoose";
import dotenv from "dotenv";
import Problem from "./src/models/Problem.js";
import ProblemMastery from "./src/models/ProblemMastery.js";
import PatternMastery from "./src/models/PatternMastery.js";
import User from "./src/models/User.js"; // IMPORT THIS!

dotenv.config();

async function testRecommendations() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("Connected to MongoDB.");

  // Get first user with pattern mastery
  const pm = await PatternMastery.findOne();
  if (!pm) {
    console.log("No users found with pattern mastery");
    return;
  }
  const userId = pm.userId;
  console.log("Testing with user:", userId);

  // 1. Identify Weakest Patterns
  const weakPatterns = await PatternMastery.find({ userId })
    .sort({ mastery: 1 })
    .limit(3);

  console.log("Weak Patterns:", weakPatterns.map(p => ({ pattern: p.pattern, mastery: p.mastery })));

  // 2. Identify Solved Problems
  const solvedRecords = await ProblemMastery.find({ userId }).populate("problemId");
  const solvedProblemIds = solvedRecords.map(record => record.problemId._id);
  console.log("Solved Problems:");
  solvedRecords.forEach(r => console.log(`- [${r.problemId._id}] ${r.problemId.title}`));

  // 3. Match & Select Problems
  for (const patternRecord of weakPatterns) {
    const patternName = patternRecord.pattern;
    console.log(`\nChecking pattern: ${patternName}`);
    
    let targetDifficulty = "Easy";
    if (patternRecord.mastery < 50) targetDifficulty = "Easy";
    else if (patternRecord.mastery < 80) targetDifficulty = "Medium";
    else targetDifficulty = "Hard";

    let matchedProblems = await Problem.find({
      patterns: patternName,
      _id: { $nin: solvedProblemIds },
      difficulty: targetDifficulty
    }).limit(10);
    console.log(`Matched (Strict Difficulty ${targetDifficulty}):`, matchedProblems.length);

    if (matchedProblems.length === 0) {
      matchedProblems = await Problem.find({
        patterns: patternName,
        _id: { $nin: solvedProblemIds }
      }).limit(10);
      console.log(`Matched (Fallback Any Difficulty):`, matchedProblems.length);
    }
    
    console.log(`Selected problems:`, matchedProblems.map(p => p.title));
  }

  mongoose.disconnect();
}
testRecommendations();
