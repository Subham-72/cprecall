import fetch from 'node-fetch';

async function request(endpoint, token) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Cookie = `token=${token}`; 
  const res = await fetch(`http://localhost:5000/api${endpoint}`, { headers });
  const data = await res.json();
  return { status: res.status, data };
}

async function runErrorTest() {
  const user_res = await fetch('http://localhost:5000/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'User Err', email: 'user_err_' + Date.now() + '@test.com', password: 'password123' })
  });
  const setCookie = user_res.headers.get('set-cookie');
  const token = setCookie.match(/token=([^;]+)/)[1];

  console.log("Testing invalid problem ID...");
  const p1 = await request('/problems/invalid-id', token);
  console.log(p1.status, p1.data);
  
  console.log("Testing review with missing fields...");
  const res = await fetch('http://localhost:5000/api/reviews', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Cookie': `token=${token}` },
    body: JSON.stringify({ problemId: 'invalid-id' })
  });
  console.log(res.status, await res.json());
}

runErrorTest();
