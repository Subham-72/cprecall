import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

import User from './src/models/User.js';
import Problem from './src/models/Problem.js';
import ProblemMastery from './src/models/ProblemMastery.js';
import AcceptedSolution from './src/models/AcceptedSolution.js';
import SolvingSession from './src/models/SolvingSession.js';
import FSRSState from './src/models/FSRSState.js';
import PatternMastery from './src/models/PatternMastery.js';

async function inspect() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/cprecall');
  console.log("Connected to MongoDB");

  const users = await User.find({});
  console.log(`Users count: ${users.length}`);
  for (const u of users) {
    console.log(`\n--- User: ${u.email} (${u._id}) ---`);
    
    const masteries = await ProblemMastery.find({ userId: u._id }).populate('problemId');
    console.log(`Masteries (${masteries.length}):`);
    for (const m of masteries) {
      console.log(` - Problem: ${m.problemId?.title} (leetcodeId: ${m.problemId?.leetcodeId}) | Mastery: ${m.mastery}`);
      console.log(`   Components:`, m.components);
      console.log(`   totalTimeSeconds: ${m.totalTimeSeconds}, totalSubmissions: ${m.totalSubmissions}, hintsUsed: ${m.hintsUsedCount}`);
    }

    const solutions = await AcceptedSolution.find({ userId: u._id }).populate('problemId');
    console.log(`Accepted Solutions (${solutions.length}):`);
    for (const s of solutions) {
      console.log(` - Problem: ${s.problemId?.title} | Lang: ${s.language} | Runtime: ${s.runtime} | Memory: ${s.memory}`);
      console.log(`   Analysis:`, s.analysisResult);
    }

    const fsrs = await FSRSState.find({ userId: u._id }).populate('problemId');
    console.log(`FSRS States (${fsrs.length}):`);
    for (const f of fsrs) {
      console.log(` - Problem: ${f.problemId?.title} | Rating: ${f.rating} | NextReview: ${f.nextReviewDate} | Interval: ${f.intervalDays} | Ease: ${f.easeFactor}`);
    }

    const patterns = await PatternMastery.find({ userId: u._id });
    console.log(`Pattern Masteries (${patterns.length}):`);
    for (const p of patterns) {
      console.log(` - Pattern: ${p.pattern} | Mastery: ${p.mastery} | Attempted: ${p.totalProblemsAttempted} | Solved: ${p.totalProblemsSolved}`);
    }
  }

  process.exit(0);
}

inspect().catch(err => { console.error(err); process.exit(1); });
