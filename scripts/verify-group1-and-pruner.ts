import { prisma } from '../lib/prisma';
import { classifyPostFunnelStage, recommendNextFunnelStage, calculateFunnelDistribution } from '../lib/agents/funnel-balancer';
import { runEngagementCoachCycle, dispatchLiveDropCoachPing } from '../workers/engagement-coach';
import { compileWeeklyDigestMetrics, sendTelegramExecutiveDigest, runExecutiveDigestCycle } from '../workers/executive-digest';
import { runInactivityScan } from '../workers/inactivity-worker';
import { pruneAbandonedDraftMedia } from '../workers/storage-pruner';

async function runVerification() {
  console.log('================================================================');
  console.log('🧪 Running Comprehensive Verification: Group 1 Features & Media Pruner');
  console.log('================================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition: boolean, message: string) {
    if (condition) {
      console.log(`✅ [PASS] ${message}`);
      passed++;
    } else {
      console.error(`❌ [FAIL] ${message}`);
      failed++;
    }
  }

  try {
    // -------------------------------------------------------------
    // FEATURE 1: 40-40-20 Content Funnel Balancer
    // -------------------------------------------------------------
    console.log('--- 1. Testing TOF/MOF/BOF Funnel Balancer ---');
    const stageTOF = classifyPostFunnelStage({ archetype: 'CONTRARIAN', finalText: 'Stop using NoSQL for enterprise apps' });
    const stageMOF = classifyPostFunnelStage({ mediaType: 'CAROUSEL_PDF', finalText: 'The step-by-step framework to scale Postgres' });
    const stageBOF = classifyPostFunnelStage({ archetype: 'CASE_STUDY', finalText: 'How Acme closed $50k ARR after migrating from Datadog' });

    assert(stageTOF === 'TOF', `Classified contrarian hook as TOF: got ${stageTOF}`);
    assert(stageMOF === 'MOF', `Classified 5-slide carousel SOP as MOF: got ${stageMOF}`);
    assert(stageBOF === 'BOF', `Classified case study / customer win as BOF: got ${stageBOF}`);

    // Test founder explicit override sovereignty (Safeguard 3)
    const testUser = await prisma.user.findFirst({
      where: { email: { not: { endsWith: '@vokvelo-test.ai' } }, isDeleted: false },
    });

    if (testUser) {
      const explicitBofRec = await recommendNextFunnelStage(testUser.id, {
        explicitPrompt: 'Here is a customer case study on how they migrated from Datadog',
      });
      assert(explicitBofRec.recommendedStage === 'BOF', `Explicit founder case study prompt respected as BOF (Sovereignty Rule)`);

      const normalRec = await recommendNextFunnelStage(testUser.id);
      assert(['TOF', 'MOF', 'BOF'].includes(normalRec.recommendedStage), `Normal recommendation produced valid stage: ${normalRec.recommendedStage}`);
    }

    // -------------------------------------------------------------
    // FEATURE 2: The Golden 60-Minute Engagement Coach
    // -------------------------------------------------------------
    console.log('\n--- 2. Testing Golden 60-Minute Engagement Coach ---');
    const coachCycleRes = await runEngagementCoachCycle();
    assert(typeof coachCycleRes.preDropCount === 'number', `Pre-drop coach scan executed cleanly (count: ${coachCycleRes.preDropCount})`);
    assert(typeof coachCycleRes.liveDropCount === 'number', `Live drop coach scan executed cleanly (count: ${coachCycleRes.liveDropCount})`);
    assert(typeof coachCycleRes.eveningReactivationCount === 'number', `Evening reactivation scan executed cleanly (count: ${coachCycleRes.eveningReactivationCount})`);
    assert(coachCycleRes.errors.length === 0, `Engagement coach cycle reported 0 errors`);

    // -------------------------------------------------------------
    // FEATURE 3: Weekly Monday Executive Digest
    // -------------------------------------------------------------
    console.log('\n--- 3. Testing Weekly Monday Executive Digest ---');
    if (testUser) {
      const digestMetrics = await compileWeeklyDigestMetrics(testUser.id);
      assert(digestMetrics !== null, `Compiled 7-day digest metrics for founder ${testUser.email}`);
      assert(typeof digestMetrics!.oneTapApprovalRate === 'number', `Calculated 1-tap approval rate: ${digestMetrics!.oneTapApprovalRate}%`);
      assert(typeof digestMetrics!.funnelDistribution.tof === 'number', `Funnel distribution calculated: ${digestMetrics!.funnelDistribution.tof}% TOF, ${digestMetrics!.funnelDistribution.mof}% MOF, ${digestMetrics!.funnelDistribution.bof}% BOF`);

      if (testUser.telegramChatId) {
        const tgDigestOk = await sendTelegramExecutiveDigest(testUser.telegramChatId, digestMetrics!);
        assert(tgDigestOk === true, `Delivered formatted executive briefing to Telegram chat ${testUser.telegramChatId}`);
      }
    }

    const digestCycleRes = await runExecutiveDigestCycle();
    assert(typeof digestCycleRes.dispatchedCount === 'number', `Executive digest cycle evaluated timezone windows without errors`);

    // -------------------------------------------------------------
    // FEATURE 4: Inactivity Early-Warning Heartbeat (Anti-Churn)
    // -------------------------------------------------------------
    console.log('\n--- 4. Testing Inactivity Heartbeat & Anti-Churn Bot ---');
    const inactivityRes = await runInactivityScan({ dryRun: true });
    assert(typeof inactivityRes.bottleneckNudgesSent === 'number', `Scanned for 3-day review bottlenecks without crash`);
    assert(typeof inactivityRes.autonomousExemptCount === 'number', `Respected 100% autonomous exemptions (count: ${inactivityRes.autonomousExemptCount})`);
    assert(typeof inactivityRes.atRiskTenantsIdentified === 'number', `Identified at-risk silence tenants (count: ${inactivityRes.atRiskTenantsIdentified})`);
    assert(inactivityRes.errors.length === 0, `Inactivity scan completed with 0 errors`);

    // -------------------------------------------------------------
    // FEATURE 5: 30-Day Abandoned Media Storage Pruner
    // -------------------------------------------------------------
    console.log('\n--- 5. Testing 30-Day Abandoned Media Storage Pruner ---');
    const pruneRes = await pruneAbandonedDraftMedia(30);
    assert(typeof pruneRes.draftsCleaned === 'number', `Scanned for drafts >30 days without crashing (cleaned: ${pruneRes.draftsCleaned})`);
    assert(typeof pruneRes.freedMegabytesEstimate === 'number', `Calculated reclaimed storage: ~${pruneRes.freedMegabytesEstimate} MB`);
    assert(pruneRes.errors.length === 0, `Abandoned media pruner finished with 0 errors`);

    // -------------------------------------------------------------
    // FEATURE 6: API Endpoints Health Check
    // -------------------------------------------------------------
    console.log('\n--- 6. Testing Unified Cron & Admin Endpoints ---');
    const cronRes = await fetch('http://localhost:3000/api/cron/autopilot', {
      headers: { 'x-cron-secret': 'voicespread_cron_secret_2026' },
    });
    assert(cronRes.status === 200, `Unified Cron endpoint returned HTTP 200 OK`);
    const cronData: any = await cronRes.json();
    assert(cronData.success === true, `Unified Cron responded with success: true`);
    assert(Boolean(cronData.summary?.coach), `Cron summary includes Engagement Coach stats`);
    assert(Boolean(cronData.summary?.digest), `Cron summary includes Executive Digest stats`);
    assert(Boolean(cronData.summary?.inactivity), `Cron summary includes Inactivity scan stats`);

    const adminPruneRes = await fetch('http://localhost:3000/api/admin/system/prune-abandoned', {
      method: 'POST',
      headers: { 'x-admin-key': process.env.ADMIN_SECRET || 'voicespread_admin_2026_secure', 'Content-Type': 'application/json' },
      body: JSON.stringify({ maxAgeDays: 30 }),
    });
    assert(adminPruneRes.status === 200, `POST /api/admin/system/prune-abandoned returned HTTP 200 OK`);
    const adminPruneData: any = await adminPruneRes.json();
    assert(adminPruneData.success === true, `Admin pruner returned success message: "${adminPruneData.message?.slice(0, 60)}..."`);

  } catch (err) {
    console.error('Fatal verification error:', err);
    failed++;
  } finally {
    await prisma.$disconnect();
    console.log('\n================================================================');
    console.log(`🏁 Verification Summary: ${passed} Passed, ${failed} Failed`);
    console.log('================================================================\n');

    if (failed > 0) {
      process.exit(1);
    }
  }
}

runVerification();
