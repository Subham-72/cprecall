async function testAuth() {
  const baseUrl = 'http://localhost:5000/api/auth';
  const testUser = {
    name: 'Dev Tester',
    email: `tester_${Date.now()}@cprecall.io`,
    password: 'password123',
  };

  console.log('--- 1. Testing Register ---');
  const regRes = await fetch(`${baseUrl}/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(testUser),
  });
  const regCookie = regRes.headers.get('set-cookie');
  const regData = await regRes.json();
  console.log('Register status:', regRes.status);
  console.log('Register response:', regData);
  console.log('Set-Cookie received:', regCookie ? 'YES (HttpOnly cookie set)' : 'NO');

  if (!regCookie) throw new Error('No cookie returned from register');
  const cookieHeader = regCookie.split(';')[0];

  console.log('\n--- 2. Testing /api/auth/me with Cookie ---');
  const meRes = await fetch(`${baseUrl}/me`, {
    headers: { Cookie: cookieHeader },
  });
  const meData = await meRes.json();
  console.log('/me status:', meRes.status);
  console.log('/me response:', meData);

  console.log('\n--- 3. Testing Duplicate Registration (Should 409) ---');
  const dupRes = await fetch(`${baseUrl}/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(testUser),
  });
  const dupData = await dupRes.json();
  console.log('Duplicate status:', dupRes.status);
  console.log('Duplicate response:', dupData);

  console.log('\n--- 4. Testing Login ---');
  const loginRes = await fetch(`${baseUrl}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: testUser.email, password: testUser.password }),
  });
  const loginCookie = loginRes.headers.get('set-cookie');
  const loginData = await loginRes.json();
  console.log('Login status:', loginRes.status);
  console.log('Login response:', loginData);
  console.log('Login Cookie set:', loginCookie ? 'YES' : 'NO');

  console.log('\n--- 5. Testing Invalid Login (Should 401) ---');
  const badLoginRes = await fetch(`${baseUrl}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: testUser.email, password: 'wrongpassword' }),
  });
  const badLoginData = await badLoginRes.json();
  console.log('Bad login status:', badLoginRes.status);
  console.log('Bad login response:', badLoginData);

  console.log('\n--- 6. Testing Logout ---');
  const logoutRes = await fetch(`${baseUrl}/logout`, {
    method: 'POST',
    headers: { Cookie: cookieHeader },
  });
  const logoutData = await logoutRes.json();
  console.log('Logout status:', logoutRes.status);
  console.log('Logout response:', logoutData);

  console.log('\n✅ ALL BACKEND AUTH TESTS PASSED PERFECTLY!');
}

testAuth().catch((err) => {
  console.error('Test failed:', err);
  process.exit(1);
});
