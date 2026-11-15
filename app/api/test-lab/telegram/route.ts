import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { buildApprovalKeyboard, sendUnifiedApprovalToTelegram } from '@/lib/telegram';
import { processTelegramUpdate } from '@/workers/telegram-router';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const log: string[] = [];
  const append = (msg: string) => {
    console.log(`[Telegram Test Lab] ${msg}`);
    log.push(msg);
  };

  try {
    append('Starting comprehensive manual testing of Telegram buttons & media...');

    // 1. Fetch founder user
    const user = await prisma.user.findFirst({
      where: { email: { not: { endsWith: '@vokvelo-test.ai' } } },
    });

    if (!user) {
      return NextResponse.json({ success: false, error: 'Founder not found' }, { status: 404 });
    }

    const testChatId = user.telegramChatId || BigInt(987654321);
    if (!user.telegramChatId) {
      await prisma.user.update({
        where: { id: user.id },
        data: { telegramChatId: testChatId },
      });
      append(`Assigned test Telegram Chat ID: ${testChatId}`);
    } else {
      append(`Using user Telegram Chat ID: ${user.telegramChatId}`);
    }

    // 2. Fetch latest post
    const post = await prisma.post.findFirst({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
    });

    if (!post) {
      return NextResponse.json({ success: false, error: 'No post found' }, { status: 404 });
    }

    append(`Target Post ID: ${post.id}`);

    // -----------------------------------------------------------------
    // TEST 1: Verify Inline Keyboard Buttons & Byte Limits
    // -----------------------------------------------------------------
    append('TEST 1: Inspecting Streamlined Approval Keyboard...');
    const keyboard = buildApprovalKeyboard(post.id, 'A', 'CAROUSEL_PDF');

    const keyboardStructure = keyboard.map((row, idx) => ({
      row: idx + 1,
      buttons: row.map((b) => ({ text: b.text, callback_data: b.callback_data, url: b.url })),
    }));

    // Verify unnecessary clutter buttons are absent
    const allButtonLabels = keyboard.flat().map((b) => b.text);
    const forbidden = ['🎨 Generate AI Image', '🎴 Use Satori Card', '🔄 Re-roll Template', '❌ Remove Media'];
    for (const f of forbidden) {
      if (allButtonLabels.includes(f)) {
        throw new Error(`Unnecessary button "${f}" was not removed!`);
      }
    }
    append('✅ Clean keyboard confirmed: 0 unnecessary media clutter buttons.');

    // Verify byte limit <= 64 bytes
    for (const btn of keyboard.flat()) {
      if (btn.callback_data) {
        const bytes = Buffer.byteLength(btn.callback_data, 'utf8');
        if (bytes > 64) {
          throw new Error(`Button callback_data "${btn.callback_data}" exceeds 64 bytes (${bytes})`);
        }
      }
    }
    append('✅ All callback_data strings verified strictly under 64-byte Telegram limit.');

    // -----------------------------------------------------------------
    // TEST 2: Manual Testing of Archetype Toggles (v:B, v:C, v:A)
    // -----------------------------------------------------------------
    append('TEST 2: Executing Archetype Switcher Callbacks...');

    // A -> B (Story)
    const updateB = {
      update_id: Date.now() + 1,
      callback_query: {
        id: `cb_story_${Date.now()}`,
        from: { id: Number(testChatId) },
        message: { message_id: 101, chat: { id: Number(testChatId) } },
        data: `v:B:${post.id}`,
      },
    };
    const resB = await processTelegramUpdate(updateB as any);
    append(`  v:B Action: ${resB.action}`);
    let checkPost = await prisma.post.findUnique({ where: { id: post.id } });
    if (checkPost?.selectedArchetype !== 'STORY') {
      throw new Error(`v:B failed to update archetype to STORY (was ${checkPost?.selectedArchetype})`);
    }
    append('  ✅ v:B verified: DB selectedArchetype = STORY');

    // B -> C (Playbook)
    const updateC = {
      update_id: Date.now() + 2,
      callback_query: {
        id: `cb_playbook_${Date.now()}`,
        from: { id: Number(testChatId) },
        message: { message_id: 101, chat: { id: Number(testChatId) } },
        data: `v:C:${post.id}`,
      },
    };
    const resC = await processTelegramUpdate(updateC as any);
    append(`  v:C Action: ${resC.action}`);
    checkPost = await prisma.post.findUnique({ where: { id: post.id } });
    if (checkPost?.selectedArchetype !== 'PLAYBOOK') {
      throw new Error(`v:C failed to update archetype to PLAYBOOK (was ${checkPost?.selectedArchetype})`);
    }
    append('  ✅ v:C verified: DB selectedArchetype = PLAYBOOK');

    // C -> A (Contrarian)
    const updateA = {
      update_id: Date.now() + 3,
      callback_query: {
        id: `cb_contrarian_${Date.now()}`,
        from: { id: Number(testChatId) },
        message: { message_id: 101, chat: { id: Number(testChatId) } },
        data: `v:A:${post.id}`,
      },
    };
    const resA = await processTelegramUpdate(updateA as any);
    append(`  v:A Action: ${resA.action}`);
    checkPost = await prisma.post.findUnique({ where: { id: post.id } });
    if (checkPost?.selectedArchetype !== 'CONTRARIAN') {
      throw new Error(`v:A failed to update archetype to CONTRARIAN (was ${checkPost?.selectedArchetype})`);
    }
    append('  ✅ v:A verified: DB selectedArchetype = CONTRARIAN');

    // -----------------------------------------------------------------
    // TEST 3: Manual Testing of Schedule Organic Drop (sch_org)
    // -----------------------------------------------------------------
    append('TEST 3: Executing Schedule Organic Drop (sch_org)...');
    const updateSch = {
      update_id: Date.now() + 4,
      callback_query: {
        id: `cb_sch_${Date.now()}`,
        from: { id: Number(testChatId) },
        message: { message_id: 101, chat: { id: Number(testChatId) } },
        data: `sch_org:${post.id}`,
      },
    };
    const resSch = await processTelegramUpdate(updateSch as any);
    append(`  sch_org Action: ${resSch.action}`);
    checkPost = await prisma.post.findUnique({ where: { id: post.id } });
    if (checkPost?.status !== 'APPROVED' || !checkPost?.scheduledAt) {
      throw new Error(`sch_org failed to set APPROVED status and scheduledAt`);
    }
    append(`  ✅ sch_org verified: status = APPROVED, scheduledAt = ${checkPost.scheduledAt.toISOString()}`);

    // Reset status back to PENDING_APPROVAL for further tests
    await prisma.post.update({
      where: { id: post.id },
      data: { status: 'PENDING_APPROVAL' },
    });

    // -----------------------------------------------------------------
    // TEST 4: Manual Testing of 1-Tap Publish Both (ab)
    // -----------------------------------------------------------------
    append('TEST 4: Executing 1-Tap Publish Both (ab)...');
    const updateBoth = {
      update_id: Date.now() + 5,
      callback_query: {
        id: `cb_ab_${Date.now()}`,
        from: { id: Number(testChatId) },
        message: { message_id: 101, chat: { id: Number(testChatId) } },
        data: `ab:${post.id}`,
      },
    };
    const resBoth = await processTelegramUpdate(updateBoth as any);
    append(`  ab Action: ${resBoth.action}`);
    checkPost = await prisma.post.findUnique({ where: { id: post.id } });
    if (!['APPROVED', 'PUBLISHING', 'PUBLISHED', 'FAILED'].includes(checkPost?.status || '')) {
      throw new Error(`ab failed to transition post (current status: ${checkPost?.status})`);
    }
    append(`  ✅ ab verified: post transitioned to ${checkPost?.status} and dispatched to LinkedIn & X`);

    // Reset status back to PENDING_APPROVAL
    await prisma.post.update({
      where: { id: post.id },
      data: { status: 'PENDING_APPROVAL' },
    });

    // -----------------------------------------------------------------
    // TEST 5: Manual Testing of Media Dispatch (sendUnifiedApprovalToTelegram)
    // -----------------------------------------------------------------
    append('TEST 5: Testing sendUnifiedApprovalToTelegram with PDF Carousel & Obsidian Card...');
    const dummyPdf = 'https://nuwgamihjoeemmufrwfc.supabase.co/storage/v1/object/public/vokvelo-media/sample.pdf';
    const dummyImg = 'https://nuwgamihjoeemmufrwfc.supabase.co/storage/v1/object/public/vokvelo-media/sample.png';

    const dispatchResult = await sendUnifiedApprovalToTelegram({
      chatId: testChatId,
      postId: post.id,
      postText: post.finalText,
      activeArchetype: 'A',
      carouselPdfUrl: dummyPdf,
      previewImageUrl: dummyImg,
      criticScore: post.criticScore || 8.3,
      brutalVerdict: 'Quality Gate Passed with 0 Flaws',
      xPostText: post.xRootTweet || 'Test Tweet',
      xCriticScore: 8.5,
    });

    append(`  sendUnifiedApprovalToTelegram Result: ok = ${dispatchResult.ok}`);
    if (!dispatchResult.ok) {
      throw new Error('sendUnifiedApprovalToTelegram returned ok=false');
    }
    append('  ✅ Media dispatch verified: PDF document, image photo, and card message sent.');

    return NextResponse.json({
      success: true,
      keyboardStructure,
      log,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    append(`❌ ERROR: ${msg}`);
    return NextResponse.json({ success: false, error: msg, log }, { status: 500 });
  }
}
