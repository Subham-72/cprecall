import mongoose from 'mongoose';
import fetch from 'node-fetch';
import dotenv from 'dotenv';
dotenv.config();

const API_BASE = 'http://localhost:5000/api';

async function request(endpoint, options = {}, token) {
  const headers = { 'Content-Type': 'application/json', ...options.headers };
  if (token) {
    headers.Cookie = `token=${token}`; 
  }
  const res = await fetch(`${API_BASE}${endpoint}`, { ...options, headers });
  let data;
  try { data = await res.json(); } catch(e) {}
  
  const setCookie = res.headers.get('set-cookie');
  let returnedToken = null;
  if (setCookie) {
    const match = setCookie.match(/token=([^;]+)/);
    if (match) returnedToken = match[1];
  }
  
  return { status: res.status, data, token: returnedToken || token };
}

async function runIsolationTest() {
  console.log("=== RUNNING USER DATA ISOLATION TEST ===");
  try {
    const userA_res = await request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name: 'User A', email: 'usera_' + Date.now() + '@test.com', password: 'password123' })
    });
    const tokenA = userA_res.token;
    console.log("Created User A");

    const userB_res = await request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name: 'User B', email: 'userb_' + Date.now() + '@test.com', password: 'password123' })
    });
    const tokenB = userB_res.token;
    console.log("Created User B");

    console.log("Seeding submission for User A...");
    const submissionBody = {
      problemId: 1, // Leetcode ID
      title: "Two Sum",
      titleSlug: "two-sum",
      difficulty: "Easy",
      patterns: ["Arrays", "Hashing"],
      sessionStart: new Date(Date.now() - 300000).toISOString(),
      sessionEnd: new Date().toISOString(),
      submissionHistory: [{
        submissionId: "sub1",
        status: "Accepted",
        runtime: 50,
        memory: 14.2,
        timestamp: Date.now(),
        language: "python"
      }],
      acceptedSubmissionId: "sub1",
      acceptedCode: "class Solution:\n    def twoSum(self, nums, target):\n        return []",
      language: "python",
      hintsUsed: 0,
      analysisResult: {
        actualTimeComplexity: "O(N)",
        actualSpaceComplexity: "O(N)",
        optimalTimeComplexity: "O(N)",
        optimalSpaceComplexity: "O(N)",
        explanation: "Good job."
      }
    };
    
    const ingestRes = await request('/ingestion/submission', {
      method: 'POST',
      body: JSON.stringify(submissionBody)
    }, tokenA);
    console.log("Ingestion for User A status:", ingestRes.status);
    if (ingestRes.status !== 201) {
      console.log("Error details:", ingestRes.data);
      return;
    }

    const dashA = await request('/dashboard', {}, tokenA);
    console.log("User A Dashboard solved count:", dashA.data?.stats?.totalSolved);

    const dashB = await request('/dashboard', {}, tokenB);
    console.log("User B Dashboard solved count:", dashB.data?.stats?.totalSolved);
    
    const patB = await request('/patterns', {}, tokenB);
    console.log("User B Patterns count:", patB.data?.patterns?.length);
    
    const probB = await request('/problems', {}, tokenB);
    const solvedProbsB = probB.data?.problems?.filter(p => p.userState.solved) || [];
    console.log("User B Solved Problems in library:", solvedProbsB.length);

    if (dashB.data?.stats?.totalSolved > 0 || patB.data?.patterns?.length > 0 || solvedProbsB.length > 0) {
      console.error("FAIL: User B can see User A's data!");
    } else {
      console.log("SUCCESS: User data is isolated across standard routes.");
    }

  } catch (err) {
    console.error("Test execution failed:", err);
  }
}

runIsolationTest();
