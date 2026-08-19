import dotenv from 'dotenv';
dotenv.config();

import { analyzeCodeComplexity } from './src/services/llm/codeAnalysis.js';

async function runTest() {
  console.log("Starting analysis test...");
  try {
    const result = await analyzeCodeComplexity({
      code: "def twoSum(nums, target):\n    return []",
      problemTitle: "Two Sum",
      difficulty: "Easy",
      language: "python"
    });
    console.log("SUCCESS. Received analysis:");
    console.log(JSON.stringify(result, null, 2));
  } catch (err) {
    console.error("FAILED. Error:");
    console.error(err);
  }
}

runTest();
