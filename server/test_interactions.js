import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function test() {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  const interaction = await ai.interactions.create({
    model: "gemini-3.6-flash",
    input: "Return a JSON object with a single key 'status' set to 'success'. Nothing else, just raw JSON."
  });
  
  console.log(JSON.stringify(interaction, null, 2));
}

test().catch(console.error);
