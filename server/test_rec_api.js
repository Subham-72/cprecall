import mongoose from "mongoose";
import dotenv from "dotenv";
import { getRecommendations } from "./src/controllers/recommendationController.js";
import User from "./src/models/User.js";
import PatternMastery from "./src/models/PatternMastery.js";

dotenv.config();

async function testApi() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("Connected to MongoDB.");

  const pm = await PatternMastery.findOne();
  const req = { user: { userId: pm.userId } };
  const res = {
    status: (code) => {
      console.log("Status:", code);
      return {
        json: (data) => {
          console.log("Response JSON:");
          console.log(JSON.stringify(data, null, 2));
        }
      }
    }
  };
  const next = (err) => console.error("Error:", err);

  await getRecommendations(req, res, next);

  mongoose.disconnect();
}
testApi();
