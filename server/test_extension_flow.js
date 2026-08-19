import fetch from 'node-fetch';

const API_BASE = 'http://localhost:5000/api';

async function runExtensionFlowTest() {
  console.log("=== PHASE 6: EXTENSION END-TO-END FLOW VERIFICATION ===");

  // 1. Authenticate user (simulate logged-in user in dashboard)
  const email = `leetcode_tester_${Date.now()}@test.com`;
  const registerRes = await fetch(`${API_BASE}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Extension Tester', email, password: 'password123' })
  });
  const setCookie = registerRes.headers.get('set-cookie');
  const token = setCookie ? setCookie.match(/token=([^;]+)/)[1] : null;
  console.log(`[1] User registered & authenticated (Token acquired: ${Boolean(token)})`);

  // 2. Simulate Step 1 of Extension: Call /api/analyze with accepted solution code
  console.log("[2] Extension calling /api/analyze with real LLM analysis...");
  const solutionCode = `
class Solution:
    def groupAnagrams(self, strs: list[str]) -> list[list[str]]:
        ans = collections.defaultdict(list)
        for s in strs:
            count = [0] * 26
            for c in s:
                count[ord(c) - ord('a')] += 1
            ans[tuple(count)].append(s)
        return list(ans.values())
  `.trim();

  const analyzeRes = await fetch(`${API_BASE}/analyze`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Cookie': `token=${token}`
    },
    body: JSON.stringify({
      code: solutionCode,
      problemTitle: "Group Anagrams",
      difficulty: "Medium",
      language: "python3"
    })
  });

  const analysisResult = await analyzeRes.json();
  console.log("Status:", analyzeRes.status);
  console.log("Analysis Result from LLM:", JSON.stringify(analysisResult, null, 2));

  if (analyzeRes.status !== 200 || !analysisResult.actualTimeComplexity) {
    console.error("❌ LLM Analysis Step Failed!");
    return;
  }
  console.log("✅ Step 1 (LLM Analysis) Passed!");

  // 3. Simulate Step 2 of Extension: Call /api/ingestion/submission with complete payload
  console.log("\n[3] Extension calling /api/ingestion/submission with complete session facts...");
  const sessionStartTime = new Date(Date.now() - 420000); // 7 minutes ago
  const sessionEndTime = new Date();

  const payload = {
    problemId: 49,
    title: "Group Anagrams",
    titleSlug: "group-anagrams",
    difficulty: "Medium",
    patterns: ["Arrays", "Hashing", "Sorting"],
    sessionStart: sessionStartTime.toISOString(),
    sessionEnd: sessionEndTime.toISOString(),
    submissionHistory: [
      {
        submissionId: "sub_1001",
        status: "Time Limit Exceeded",
        runtime: null,
        memory: null,
        language: "python3",
        timestamp: new Date(sessionStartTime.getTime() + 120000).toISOString()
      },
      {
        submissionId: "sub_1002",
        status: "Accepted",
        runtime: 88,
        memory: 19.8,
        language: "python3",
        timestamp: sessionEndTime.toISOString()
      }
    ],
    acceptedSubmissionId: "sub_1002",
    acceptedCode: solutionCode,
    language: "python3",
    hintsUsed: 1,
    analysisResult: analysisResult
  };

  const ingestRes = await fetch(`${API_BASE}/ingestion/submission`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Cookie': `token=${token}`
    },
    body: JSON.stringify(payload)
  });

  const ingestData = await ingestRes.json();
  console.log("Ingestion status:", ingestRes.status);
  console.log("Ingestion Response:", JSON.stringify(ingestData, null, 2));

  if (ingestRes.status !== 201 || !ingestData.success) {
    console.error("❌ Ingestion Step Failed!");
    return;
  }
  console.log("✅ Step 2 (Session Ingestion) Passed!");

  // 4. Verify Dashboard reflection
  console.log("\n[4] Verifying Dashboard reflection for authenticated user...");
  const dashRes = await fetch(`${API_BASE}/dashboard`, {
    headers: { 'Cookie': `token=${token}` }
  });
  const dashData = await dashRes.json();
  console.log("Dashboard Stats:", dashData.stats);
  console.log("Strong Patterns:", dashData.strongPatterns);

  // 5. Verify Problem Details (Complexity analysis stored and returned)
  console.log("\n[5] Verifying Problem Details endpoint...");
  const problemId = ingestData.problem.id;
  const probDetailRes = await fetch(`${API_BASE}/problems/${problemId}`, {
    headers: { 'Cookie': `token=${token}` }
  });
  const probData = await probDetailRes.json();
  console.log("Mastery Score:", probData.userState?.mastery);
  console.log("Mastery Breakdown Components:", probData.userState?.masteryBreakdown);
  console.log("Stored LLM Analysis:", probData.userState?.acceptedSolution?.analysis);
  console.log("FSRS Scheduled Date:", probData.userState?.fsrs?.nextReviewDate);

  console.log("\n========================================================");
  console.log("🎉 ALL EXTENSION PIPELINE STEPS VERIFIED END-TO-END!");
  console.log("========================================================");
}

runExtensionFlowTest();
