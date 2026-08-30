import mongoose from "mongoose";
import dotenv from "dotenv";
import FSRSState from "./src/models/FSRSState.js";
import Problem from "./src/models/Problem.js";
import User from "./src/models/User.js";

dotenv.config();

async function check() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("Connected to MongoDB.");

  const testUser = await User.findOne({ email: "subham@example.com" }); // Or whatever the user email is
  // Or just find by any user id, let's group by user
  
  const fsrsStates = await FSRSState.find().populate("problemId");
  
  if (fsrsStates.length === 0) {
    console.log("No FSRS records found in DB!");
  } else {
    console.log(`Found ${fsrsStates.length} FSRS records.`);
    fsrsStates.forEach(s => {
      console.log(`User: ${s.userId}, Problem: ${s.problemId?.title}, Rating: ${s.rating}, Next Review: ${s.nextReviewDate.toISOString()}, Interval: ${s.intervalDays}`);
    });
  }

  mongoose.disconnect();
}
check();
