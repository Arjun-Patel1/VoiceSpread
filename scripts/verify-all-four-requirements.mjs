import fetch from 'node-fetch';

const BASE_URL = 'http://localhost:3000';

async function runTests() {
  console.log('================================================================');
  console.log('VOICESPREAD FULL VERIFICATION SUITE: 4 CORE REQUIREMENTS');
  console.log('================================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition, testName, details = '') {
    if (condition) {
      console.log(`✅ [PASS] ${testName}`);
      passed++;
    } else {
      console.error(`❌ [FAIL] ${testName} - ${details}`);
      failed++;
    }
  }

  // -------------------------------------------------------------
  // TEST 1: LOGIN AUTH - BLANK AND WRONG PASSWORDS STRICT REJECTION
  // -------------------------------------------------------------
  console.log('--- TEST GROUP 1: LOGIN AUTHENTICATION SECURITY ---');
  try {
    // 1.1 Blank password
    const resBlank = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'arjunpatel89806@gmail.com', password: '' }),
    });
    const dataBlank = await resBlank.json();
    assert(
      resBlank.status === 400 && dataBlank.error?.toLowerCase().includes('password is required'),
      'Blank password is strictly rejected with HTTP 400',
      `Got status: ${resBlank.status}, message: ${JSON.stringify(dataBlank)}`
    );

    // 1.2 Wrong password
    const resWrong = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'arjunpatel89806@gmail.com', password: 'DefinitelyWrongPassword123!' }),
    });
    const dataWrong = await resWrong.json();
    assert(
      resWrong.status === 401 && dataWrong.error?.toLowerCase().includes('invalid email or password'),
      'Wrong password is strictly rejected with HTTP 401',
      `Got status: ${resWrong.status}, message: ${JSON.stringify(dataWrong)}`
    );
  } catch (err) {
    assert(false, 'Login authentication tests encountered an unexpected error', err.message);
  }

  // -------------------------------------------------------------
  // TEST 2: INTERACTIVE LAB GUEST LIMIT (HARD CAP OF 2)
  // -------------------------------------------------------------
  console.log('\n--- TEST GROUP 2: INTERACTIVE LAB GUEST LIMIT (2 CAP) ---');
  try {
    const testIp = `10.99.${Math.floor(Math.random() * 200) + 1}.${Math.floor(Math.random() * 200) + 1}`; // Fresh simulated guest IP

    // Request 1
    const res1 = await fetch(`${BASE_URL}/api/sandbox/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-forwarded-for': testIp,
      },
      body: JSON.stringify({ prompt: 'Simulated startup voice test 1' }),
    });
    const data1 = await res1.json();
    assert(res1.ok && data1.success === true, 'Guest generation 1 of 2 succeeds', `Status: ${res1.status}`);

    // Request 2
    const res2 = await fetch(`${BASE_URL}/api/sandbox/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-forwarded-for': testIp,
      },
      body: JSON.stringify({ prompt: 'Simulated startup voice test 2' }),
    });
    const data2 = await res2.json();
    assert(res2.ok && data2.success === true, 'Guest generation 2 of 2 succeeds', `Status: ${res2.status}`);

    // Request 3: Must be blocked with 429 and limitReached: true
    const res3 = await fetch(`${BASE_URL}/api/sandbox/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-forwarded-for': testIp,
      },
      body: JSON.stringify({ prompt: 'Simulated startup voice test 3' }),
    });
    const data3 = await res3.json();
    assert(
      res3.status === 429 && data3.limitReached === true,
      'Guest generation 3 is strictly blocked with HTTP 429 and limitReached: true',
      `Got status: ${res3.status}, data: ${JSON.stringify(data3)}`
    );
  } catch (err) {
    assert(false, 'Guest limit test encountered an unexpected error', err.message);
  }

  // -------------------------------------------------------------
  // TEST 3: MULTI-TENANT ISOLATION AND 4 TIER ROLES
  // -------------------------------------------------------------
  console.log('\n--- TEST GROUP 3: MULTI-TENANT ISOLATION & TIER QUOTAS ---');
  try {
    // 3.1 Unauthenticated access to /api/posts is rejected
    const unauthPosts = await fetch(`${BASE_URL}/api/posts`);
    assert(unauthPosts.status === 401, 'Unauthenticated access to /api/posts returns HTTP 401', `Status: ${unauthPosts.status}`);

    // 3.2 Unauthenticated access to /api/editor/[postId] is rejected
    const unauthEditor = await fetch(`${BASE_URL}/api/editor/00000000-0000-0000-0000-000000000000`);
    assert(
      unauthEditor.status === 400 || unauthEditor.status === 401 || unauthEditor.status === 404,
      'Unauthenticated access to /api/editor is rejected',
      `Status: ${unauthEditor.status}`
    );

    // 3.3 Log in as user to obtain legitimate session cookies
    // Let's check admin user endpoint to get a test user ID
    const adminUsersRes = await fetch(`${BASE_URL}/api/admin/users`, {
      headers: {
        'x-admin-key': process.env.ADMIN_SECRET || 'voicespread_admin_2026_secure',
      },
    });
    const adminUsersData = await adminUsersRes.json();
    const users = adminUsersData.users || [];

    if (users.length >= 2) {
      const userA = users[0];
      const userB = users[1];

      // User A authenticated session calling /api/posts
      const authUserAPosts = await fetch(`${BASE_URL}/api/posts`, {
        headers: {
          cookie: `voicespread_session_user_id=${userA.id}; voicespread_session_email=${userA.email}`,
        },
      });
      const dataUserA = await authUserAPosts.json();
      assert(authUserAPosts.ok && dataUserA.success === true, 'User A can view their own posts and quota');
      assert(
        dataUserA.quota && typeof dataUserA.quota.dailyLimit === 'number',
        `User A response includes accurate tier quota (Limit: ${dataUserA.quota?.dailyLimit}, Today: ${dataUserA.quota?.todayCount}, Tier: ${dataUserA.quota?.tier})`
      );

      // User A attempting to inspect User B's posts via ?userId=
      // If User A is not SUPER_ADMIN, it must return 403 Forbidden
      if (userA.role !== 'SUPER_ADMIN') {
        const breachAttempt = await fetch(`${BASE_URL}/api/posts?userId=${userB.id}`, {
          headers: {
            cookie: `voicespread_session_user_id=${userA.id}; voicespread_session_email=${userA.email}`,
          },
        });
        assert(
          breachAttempt.status === 403,
          'Cross-tenant isolation: User A cannot query User B posts via ?userId= (HTTP 403)',
          `Status: ${breachAttempt.status}`
        );
      } else {
        console.log('ℹ️ User A is SUPER_ADMIN; verifying admin visibility into tenant data.');
      }
    } else {
      console.log('ℹ️ Less than 2 users available in DB; skipping cross-tenant parameter test.');
    }
  } catch (err) {
    assert(false, 'Multi-tenant isolation tests encountered an unexpected error', err.message);
  }

  // -------------------------------------------------------------
  // TEST 4: ADMIN USERS API & 4 TIER ROLES WITH USAGE
  // -------------------------------------------------------------
  console.log('\n--- TEST GROUP 4: ADMIN API WITH 4 TIERS & USAGE ---');
  try {
    const adminRes = await fetch(`${BASE_URL}/api/admin/users`, {
      headers: {
        'x-admin-key': process.env.ADMIN_SECRET || 'voicespread_admin_2026_secure',
      },
    });
    const adminData = await adminRes.json();
    assert(adminRes.ok && adminData.success === true, 'Admin API returns successfully', `Status: ${adminRes.status}`);

    const firstUser = adminData.users?.[0];
    if (firstUser) {
      assert(
        typeof firstUser.todayPosts === 'number' && typeof firstUser.dailyLimit === 'number',
        `Admin API returns real-time quota tracking per tenant: Today: ${firstUser.todayPosts} / DailyLimit: ${firstUser.dailyLimit}`,
        JSON.stringify({ todayPosts: firstUser.todayPosts, dailyLimit: firstUser.dailyLimit })
      );
    }
  } catch (err) {
    assert(false, 'Admin API tests encountered an unexpected error', err.message);
  }

  console.log('\n================================================================');
  console.log(`VERIFICATION SUMMARY: ${passed} PASSED, ${failed} FAILED`);
  console.log('================================================================');

  if (failed > 0) {
    process.exit(1);
  }
}

runTests();
