import mongoose from "mongoose";
import dotenv from "dotenv";
import { getRecommendations } from "./src/controllers/recommendationController.js";
import User from "./src/models/User.js";

dotenv.config();

async function testApi() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("Connected to MongoDB.");

  // Using the user ID that has solved Trapping Rain Water
  const req = { user: { userId: "6a8371546e8cfc0603e897c1" } };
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
