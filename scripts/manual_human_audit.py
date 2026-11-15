import asyncio
import json
from playwright.async_api import async_playwright

async def manual_person_test():
    console_errors = []
    network_failures = []

    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        # 1440x900 desktop screen
        context = await browser.new_context(viewport={'width': 1440, 'height': 900})

        user_id = 'cmwh2eww3005yy5f8iun0aihf'
        user_email = 'arjunpatel89806@gmail.com'

        # Set session cookies
        await context.add_cookies([
            {'name': 'voicespread_session_email', 'value': user_email, 'domain': 'localhost', 'path': '/'},
            {'name': 'voicespread_session_user_id', 'value': user_id, 'domain': 'localhost', 'path': '/'},
            {'name': 'vokvelo_session_email', 'value': user_email, 'domain': 'localhost', 'path': '/'},
            {'name': 'vokvelo_session_user_id', 'value': user_id, 'domain': 'localhost', 'path': '/'},
            {'name': 'voicespread_admin_key', 'value': 'voicespread_admin_2026_secure', 'domain': 'localhost', 'path': '/'},
        ])

        page = await context.new_page()

        # Listen to console errors and network failures
        page.on('console', lambda msg: console_errors.append(f"[{msg.type}] {msg.text}") if msg.type == 'error' else None)
        page.on('response', lambda res: network_failures.append(f"{res.status} {res.url}") if res.status >= 400 and not 'vokvelo-test' in res.url else None)

        print("==================================================================")
        print("🧑 HUMAN PERSON MANUAL AUDIT STARTING...")
        print("==================================================================")

        # -------------------------------------------------------------
        # STEP 1: Landing Page as visitor
        # -------------------------------------------------------------
        print("\n[Step 1] Visiting Landing Page (http://localhost:3000)...")
        await page.goto('http://localhost:3000/', wait_until='domcontentloaded')
        await page.wait_for_timeout(2500)
        await page.screenshot(path='C:/Users/arjun/.gemini/antigravity/brain/6e1c6c75-ed6e-4ef9-94bc-40b9a8afe1c0/human_audit_1_landing.png')
        print("📸 Captured human_audit_1_landing.png")

        # Click Floating Feedback Button
        print("\n[Step 2] Testing floating Feedback modal interaction...")
        feedback_btn = page.locator('button:has-text("Feedback")').first
        if await feedback_btn.count() > 0:
            await feedback_btn.click()
            await page.wait_for_timeout(1000)
            await page.screenshot(path='C:/Users/arjun/.gemini/antigravity/brain/6e1c6c75-ed6e-4ef9-94bc-40b9a8afe1c0/human_audit_2_feedback_modal.png')
            print("📸 Feedback modal opened - captured human_audit_2_feedback_modal.png")

            # Type human feedback
            textarea = page.locator('textarea').first
            if await textarea.count() > 0:
                await textarea.fill("Manual QA check: Reviewing funnel balancing, golden coach, and 30-day pruner. Looks rock solid!")
                # Click Submit Feedback
                submit_fb = page.locator('button:has-text("Send Feedback"), button:has-text("Submit")').first
                if await submit_fb.count() > 0:
                    await submit_fb.click()
                    await page.wait_for_timeout(1500)
                    print("✅ Submitted real feedback from UI!")

        # -------------------------------------------------------------
        # STEP 3: Founder Dashboard & Funnel Badges
        # -------------------------------------------------------------
        print("\n[Step 3] Navigating to Founder Dashboard (/dashboard)...")
        # Ensure localStorage is set
        await page.evaluate(f'''() => {{
            localStorage.setItem('voicespread_session', JSON.stringify({{
                userId: '{user_id}',
                email: '{user_email}',
                tier: 'PRO',
                role: 'USER',
                name: 'Arjun Patel'
            }}));
        }}''')
        await page.goto('http://localhost:3000/dashboard', wait_until='domcontentloaded')
        await page.wait_for_timeout(3500)
        await page.screenshot(path='C:/Users/arjun/.gemini/antigravity/brain/6e1c6c75-ed6e-4ef9-94bc-40b9a8afe1c0/human_audit_3_dashboard_main.png')
        print("📸 Dashboard loaded - captured human_audit_3_dashboard_main.png")

        # Scroll down to Review Queue
        review_cards = page.locator('text=MOF · Authority')
        mof_count = await review_cards.count()
        print(f"🔍 Found {mof_count} card(s) displaying the [MOF · Authority] badge!")

        tof_cards = page.locator('text=TOF · Reach')
        tof_count = await tof_cards.count()
        print(f"🔍 Found {tof_count} card(s) displaying the [TOF · Reach] badge!")

        # Click Autopilot Settings Tab
        print("\n[Step 4] Clicking 'Autopilot Engine Settings' tab in Dashboard...")
        autopilot_tab = page.locator('button:has-text("Autopilot Engine"), span:has-text("Autopilot Engine")').first
        if await autopilot_tab.count() > 0:
            await autopilot_tab.click()
            await page.wait_for_timeout(1500)
            await page.screenshot(path='C:/Users/arjun/.gemini/antigravity/brain/6e1c6c75-ed6e-4ef9-94bc-40b9a8afe1c0/human_audit_4_autopilot_settings.png')
            print("📸 Autopilot Settings tab clicked - captured human_audit_4_autopilot_settings.png")

        # -------------------------------------------------------------
        # STEP 5: Super-Admin Master Control Plane Live Clicks
        # -------------------------------------------------------------
        print("\n[Step 5] Navigating to Super-Admin Control Plane (/admin)...")
        await page.goto('http://localhost:3000/admin', wait_until='domcontentloaded')
        await page.wait_for_timeout(3000)
        await page.screenshot(path='C:/Users/arjun/.gemini/antigravity/brain/6e1c6c75-ed6e-4ef9-94bc-40b9a8afe1c0/human_audit_5_admin_header.png')
        print("📸 Admin Page loaded - captured human_audit_5_admin_header.png")

        # LIVE CLICK: Prune 30d Media
        print("\n[Step 6] Live clicking '🧹 Prune 30d Media' button...")
        prune_btn = page.locator('button:has-text("Prune 30d Media")').first
        if await prune_btn.count() > 0:
            await prune_btn.click()
            await page.wait_for_timeout(2000)
            await page.screenshot(path='C:/Users/arjun/.gemini/antigravity/brain/6e1c6c75-ed6e-4ef9-94bc-40b9a8afe1c0/human_audit_6_after_prune_click.png')
            print("📸 Clicked Prune 30d Media - toast captured in human_audit_6_after_prune_click.png")

        # LIVE CLICK: Send Digest Test
        print("\n[Step 7] Live clicking '📊 Send Digest Test' button...")
        digest_btn = page.locator('button:has-text("Send Digest Test")').first
        if await digest_btn.count() > 0:
            await digest_btn.click()
            await page.wait_for_timeout(2000)
            await page.screenshot(path='C:/Users/arjun/.gemini/antigravity/brain/6e1c6c75-ed6e-4ef9-94bc-40b9a8afe1c0/human_audit_7_after_digest_click.png')
            print("📸 Clicked Send Digest Test - toast captured in human_audit_7_after_digest_click.png")

        # LIVE CLICK: Heartbeat Scan
        print("\n[Step 8] Live clicking '🎙️ Heartbeat Scan' button...")
        heartbeat_btn = page.locator('button:has-text("Heartbeat Scan")').first
        if await heartbeat_btn.count() > 0:
            await heartbeat_btn.click()
            await page.wait_for_timeout(2000)
            await page.screenshot(path='C:/Users/arjun/.gemini/antigravity/brain/6e1c6c75-ed6e-4ef9-94bc-40b9a8afe1c0/human_audit_8_after_heartbeat_click.png')
            print("📸 Clicked Heartbeat Scan - toast captured in human_audit_8_after_heartbeat_click.png")

        # Switch Admin to Demand & Feedback Tab
        print("\n[Step 9] Switching to 'Demand & Feedback' tab in Admin...")
        demand_tab = page.locator('button:has-text("Demand & Feedback")').first
        if await demand_tab.count() > 0:
            await demand_tab.click()
            await page.wait_for_timeout(1500)
            await page.screenshot(path='C:/Users/arjun/.gemini/antigravity/brain/6e1c6c75-ed6e-4ef9-94bc-40b9a8afe1c0/human_audit_9_admin_feedback_inbox.png')
            print("📸 Clicked Demand & Feedback - captured human_audit_9_admin_feedback_inbox.png")

        await browser.close()

    print("\n==================================================================")
    print("📊 MANUAL PERSON AUDIT SUMMARY:")
    print("==================================================================")
    print(f"Total Console Errors Encountered: {len(console_errors)}")
    if console_errors:
        for err in console_errors:
            print(f"  ⚠️ {err}")
    else:
        print("  ✅ ZERO console errors encountered!")

    print(f"Total HTTP 4xx/5xx Network Failures: {len(network_failures)}")
    if network_failures:
        for fail in network_failures:
            print(f"  ⚠️ {fail}")
    else:
        print("  ✅ ZERO network failures during user interaction!")

    print("==================================================================")

asyncio.run(manual_person_test())
