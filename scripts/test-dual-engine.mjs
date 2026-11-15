import { PrismaClient } from '@prisma/client';
import { executeAutopilotDraftPipeline } from '../lib/agents/autopilot.ts';
import { publishApprovedPostToLinkedIn } from '../workers/linkedin-publisher.ts';

const prisma = new PrismaClient();

async function runDualEngineVerification() {
  console.log('================================================================');
  console.log('🚀 VOICESPREAD DUAL-ENGINE ARCHITECTURE END-TO-END VERIFICATION');
  console.log('================================================================\n');

  // Find founder user
  const user = await prisma.user.findFirst({
    where: { email: { not: { endsWith: '@vokvelo-test.ai' } } },
    include: { brandBrain: true },
  });

  if (!user) {
    throw new Error('No founder user found in database');
  }

  console.log(`[Founder Profile Found] ${user.name} (${user.email}, ID: ${user.id})`);
  console.log(`LinkedIn Member: ${user.linkedinMemberId || 'Not connected'}`);
  console.log(`LinkedIn Org ID: ${user.linkedinOrgId || 'Not set'}\n`);

  // -------------------------------------------------------------
  // TEST 1: Generate Personal Profile Draft (AI / ML Engineer)
  // -------------------------------------------------------------
  console.log('--- TEST 1: Generating Personal Profile Draft (Persona: AI_ML_ENGINEER) ---');
  const personalResult = await executeAutopilotDraftPipeline({
    userId: user.id,
    persona: 'AI_ML_ENGINEER',
    targetDestination: 'PERSONAL',
    config: {
      enabled: true,
      approvalMode: 'HIL',
      cadence: 'MON_WED_FRI',
      generationTime: '07:00',
      publishTime: '08:30',
      timezone: 'UTC',
      minQualityScore: 7.5,
    },
  });

  console.log('Personal Draft Execution Result:', personalResult);
  if (!personalResult.success || !personalResult.postId) {
    throw new Error(`Personal Draft generation failed: ${personalResult.details}`);
  }

  const personalPost = await prisma.post.findUnique({
    where: { id: personalResult.postId },
  });

  console.log(`✅ [Personal Post Verified in DB] ID: ${personalPost.id}`);
  console.log(`   - Persona: ${personalPost.targetPersona} (Expected: AI_ML_ENGINEER)`);
  console.log(`   - Destination: ${personalPost.linkedinTargetType} (Expected: PERSONAL)`);
  console.log(`   - Critic Score: ★ ${personalPost.criticScore}/10`);
  console.log(`   - Media Type: ${personalPost.mediaType}`);
  console.log(`   - Has Publish PDF URL: ${Boolean(personalPost.publishMediaUrl)}`);
  console.log(`   - Snippet: "${personalPost.finalText.slice(0, 120).replace(/\n/g, ' ')}..."\n`);

  if (personalPost.targetPersona !== 'AI_ML_ENGINEER' || personalPost.linkedinTargetType !== 'PERSONAL') {
    throw new Error('Mismatch in Personal Post Persona or Destination');
  }

  // -------------------------------------------------------------
  // TEST 2: Generate Company Page Draft (VoiceSpread SaaS Growth)
  // -------------------------------------------------------------
  console.log('--- TEST 2: Generating Company Page Draft (Persona: SAAS_GROWTH_FOUNDER) ---');
  const companyResult = await executeAutopilotDraftPipeline({
    userId: user.id,
    persona: 'SAAS_GROWTH_FOUNDER',
    targetDestination: 'ORGANIZATION',
    targetOrgId: '105849204',
    config: {
      enabled: true,
      approvalMode: 'HIL',
      cadence: 'MON_TO_FRI',
      generationTime: '08:30',
      publishTime: '10:00',
      timezone: 'UTC',
      minQualityScore: 7.5,
    },
  });

  console.log('Company Draft Execution Result:', companyResult);
  if (!companyResult.success || !companyResult.postId) {
    throw new Error(`Company Draft generation failed: ${companyResult.details}`);
  }

  const companyPost = await prisma.post.findUnique({
    where: { id: companyResult.postId },
  });

  console.log(`✅ [Company Post Verified in DB] ID: ${companyPost.id}`);
  console.log(`   - Persona: ${companyPost.targetPersona} (Expected: SAAS_GROWTH_FOUNDER)`);
  console.log(`   - Destination: ${companyPost.linkedinTargetType} (Expected: ORGANIZATION)`);
  console.log(`   - Org ID: ${companyPost.linkedinOrgId} (Expected: 105849204)`);
  console.log(`   - Critic Score: ★ ${companyPost.criticScore}/10`);
  console.log(`   - Media Type: ${companyPost.mediaType}`);
  console.log(`   - Has Publish PDF URL: ${Boolean(companyPost.publishMediaUrl)}`);
  console.log(`   - Snippet: "${companyPost.finalText.slice(0, 120).replace(/\n/g, ' ')}..."\n`);

  if (companyPost.targetPersona !== 'SAAS_GROWTH_FOUNDER' || companyPost.linkedinTargetType !== 'ORGANIZATION') {
    throw new Error('Mismatch in Company Post Persona or Destination');
  }

  console.log('================================================================');
  console.log('🎉 ALL DUAL-ENGINE VERIFICATIONS PASSED WITH 100% SUCCESS!');
  console.log('================================================================');
}

runDualEngineVerification()
  .catch((err) => {
    console.error('❌ Verification Error:', err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
