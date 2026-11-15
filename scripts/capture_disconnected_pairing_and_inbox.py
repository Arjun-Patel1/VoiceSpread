import asyncio
from playwright.async_api import async_playwright

DISCONNECTED_USER_ID = "cmw5lq9dm0000y5yk5pwwu77l"
DISCONNECTED_EMAIL = "alex_test_founder@vokvelo-test.ai"

ADMIN_USER_ID = "cmwd3lo0n0032y5z05xmzc0sj"
ADMIN_EMAIL = "arjunpatel.shridaay@gmail.com"

ARTIFACT_DIR = "C:/Users/arjun/.gemini/antigravity/brain/6e1c6c75-ed6e-4ef9-94bc-40b9a8afe1c0"

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)

        # 1. Capture Disconnected 1-Tap LinkedIn Pairing Modal
        disc_context = await browser.new_context(viewport={"width": 1440, "height": 1100})
        await disc_context.add_cookies([
            {"name": "voicespread_session_user_id", "value": DISCONNECTED_USER_ID, "domain": "localhost", "path": "/"},
            {"name": "voicespread_session_email", "value": DISCONNECTED_EMAIL, "domain": "localhost", "path": "/"}
        ])
        dash_page = await disc_context.new_page()
        await dash_page.goto("http://localhost:3000/dashboard", wait_until="networkidle")
        await asyncio.sleep(2)

        # Click "+ Connect LinkedIn" button
        li_btn = dash_page.locator("button:has-text('Connect LinkedIn')").first
        if await li_btn.count() > 0:
            await li_btn.click()
            await asyncio.sleep(1)
            await dash_page.screenshot(path=f"{ARTIFACT_DIR}/verified_streamlined_linkedin_modal_disconnected.png", full_page=False)
            print("✓ Captured verified_streamlined_linkedin_modal_disconnected.png")
            # Close modal
            close_btn = dash_page.locator("button:has-text('✕')").first
            if await close_btn.count() > 0:
                await close_btn.click()
                await asyncio.sleep(0.5)

        # Click "+ Connect 𝕏" button
        x_btn = dash_page.locator("button:has-text('Connect 𝕏')").first
        if await x_btn.count() > 0:
            await x_btn.click()
            await asyncio.sleep(1)
            await dash_page.screenshot(path=f"{ARTIFACT_DIR}/verified_streamlined_x_modal_disconnected.png", full_page=False)
            print("✓ Captured verified_streamlined_x_modal_disconnected.png")

        # 2. Capture Admin Feedback Inbox (Scrolled view)
        admin_context = await browser.new_context(viewport={"width": 1440, "height": 1100})
        await admin_context.add_cookies([
            {"name": "voicespread_session_user_id", "value": ADMIN_USER_ID, "domain": "localhost", "path": "/"},
            {"name": "voicespread_session_email", "value": ADMIN_EMAIL, "domain": "localhost", "path": "/"}
        ])
        admin_page = await admin_context.new_page()
        await admin_page.goto("http://localhost:3000/admin", wait_until="networkidle")
        await asyncio.sleep(2)

        demand_tab = admin_page.locator("button:has-text('Demand & Feedback')")
        if await demand_tab.count() > 0:
            await demand_tab.click()
            await asyncio.sleep(1.5)
            # Scroll down to reveal Feedback Inbox and Lead Table
            await admin_page.evaluate("window.scrollTo(0, 1000)")
            await asyncio.sleep(1)
            await admin_page.screenshot(path=f"{ARTIFACT_DIR}/verified_admin_feedback_inbox_and_table.png", full_page=False)
            print("✓ Captured verified_admin_feedback_inbox_and_table.png")

        await browser.close()
        print("🎉 Finished capturing supplementary screenshots!")

if __name__ == '__main__':
    asyncio.run(main())
