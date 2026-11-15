// scripts/test-demand-feedback-api.mjs
const BASE_URL = 'http://localhost:3000';

async function runTests() {
  console.log('--- 🧪 STARTING DEMAND & FEEDBACK TEST SUITE ---');

  // Test 1: POST /api/feedback
  console.log('\n[1] Testing POST /api/feedback...');
  const feedbackRes = await fetch(`${BASE_URL}/api/feedback`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'founder.test@example.com',
      rating: 5,
      category: 'FEATURE_REQUEST',
      message: 'Love the LinkedIn vector carousels! Can we also schedule auto-reposts on weekend mornings?',
      sourceUrl: '/dashboard',
    }),
  });
  const feedbackData = await feedbackRes.json();
  console.log('Feedback POST response:', feedbackRes.status, feedbackData);
  if (!feedbackData.success) throw new Error('Feedback POST failed');
  const feedbackId = feedbackData.feedbackId;

  // Test 2: GET /api/feedback
  console.log('\n[2] Testing GET /api/feedback...');
  const getFeedbackRes = await fetch(`${BASE_URL}/api/feedback`);
  const getFeedbackData = await getFeedbackRes.json();
  console.log('Feedback GET response status:', getFeedbackRes.status);
  console.log('Feedback summary:', getFeedbackData.summary);
  console.log('Found feedbacks count:', getFeedbackData.feedbacks.length);
  if (!getFeedbackData.success || getFeedbackData.feedbacks.length === 0) {
    throw new Error('Feedback GET failed');
  }

  // Test 3: PATCH /api/feedback
  console.log('\n[3] Testing PATCH /api/feedback...');
  const patchFeedbackRes = await fetch(`${BASE_URL}/api/feedback`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      feedbackId,
      status: 'REVIEWED',
      adminNotes: 'Great suggestion, queued for Q1 release.',
    }),
  });
  const patchFeedbackData = await patchFeedbackRes.json();
  console.log('Feedback PATCH response:', patchFeedbackRes.status, patchFeedbackData);
  if (!patchFeedbackData.success) throw new Error('Feedback PATCH failed');

  // Test 4: POST /api/leads/prebook (Plan clicks for $29, $99, $179)
  console.log('\n[4] Testing POST /api/leads/prebook for $29, $99, $179...');
  const tiers = [
    { tier: 'STARTER', price: 29, email: 'starter.founder@example.com' },
    { tier: 'PRO', price: 99, email: 'pro.founder@example.com' },
    { tier: 'SCALE', price: 179, email: 'scale.team@example.com' },
  ];

  let testLeadId = '';
  for (const t of tiers) {
    const prebookRes = await fetch(`${BASE_URL}/api/leads/prebook`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: `${t.tier} User`,
        email: t.email,
        planTier: t.tier,
        billingInterval: 'MONTHLY',
        priceUsd: t.price,
        status: 'PREBOOKED',
        notes: `Interested in ${t.tier} plan at $${t.price}/mo`,
      }),
    });
    const prebookData = await prebookRes.json();
    console.log(`Prebook ${t.tier} ($${t.price}):`, prebookRes.status, prebookData);
    if (!prebookData.success) throw new Error(`Prebook ${t.tier} failed`);
    testLeadId = prebookData.leadId;
  }

  // Test 5: GET /api/leads/prebook
  console.log('\n[5] Testing GET /api/leads/prebook...');
  const getLeadsRes = await fetch(`${BASE_URL}/api/leads/prebook`);
  const getLeadsData = await getLeadsRes.json();
  console.log('Leads GET response status:', getLeadsRes.status);
  console.log('Demand summary:', getLeadsData.summary);
  console.log('Tier breakdown:', getLeadsData.breakdown);
  console.log('Leads count:', getLeadsData.leads.length);
  if (!getLeadsData.success || getLeadsData.leads.length === 0) {
    throw new Error('Leads GET failed');
  }

  // Test 6: PATCH /api/leads/prebook (Toggle notification)
  console.log('\n[6] Testing PATCH /api/leads/prebook...');
  const patchLeadRes = await fetch(`${BASE_URL}/api/leads/prebook`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      leadId: testLeadId,
      isNotified: true,
      notes: 'Sent launch notification email directly from Arjun Patel.',
    }),
  });
  const patchLeadData = await patchLeadRes.json();
  console.log('Lead PATCH response:', patchLeadRes.status, patchLeadData);
  if (!patchLeadData.success) throw new Error('Lead PATCH failed');

  // Test 7: GET /api/leads/prebook?format=csv
  console.log('\n[7] Testing GET /api/leads/prebook?format=csv...');
  const csvRes = await fetch(`${BASE_URL}/api/leads/prebook?format=csv`);
  const csvText = await csvRes.text();
  console.log('CSV status:', csvRes.status, 'Content-Type:', csvRes.headers.get('content-type'));
  console.log('CSV header preview:', csvText.split('\n').slice(0, 3).join('\n'));
  if (csvRes.status !== 200 || !csvText.includes('ID,Full Name,Email')) {
    throw new Error('CSV Export failed');
  }

  console.log('\n🎉 ALL 7 BACKEND DEMAND & FEEDBACK TESTS PASSED 100%!');
}

runTests().catch((err) => {
  console.error('❌ Test failed:', err);
  process.exit(1);
});
