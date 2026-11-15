import asyncio
from playwright.async_api import async_playwright

USER_ID = "cmwd3lo0n0032y5z05xmzc0sj"
EMAIL = "arjunpatel.shridaay@gmail.com"
ARTIFACT_DIR = "C:/Users/arjun/.gemini/antigravity/brain/6e1c6c75-ed6e-4ef9-94bc-40b9a8afe1c0"

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        auth_context = await browser.new_context(viewport={"width": 1440, "height": 1050})
        await auth_context.add_cookies([
            {"name": "voicespread_session_user_id", "value": USER_ID, "domain": "localhost", "path": "/"},
            {"name": "voicespread_session_email", "value": EMAIL, "domain": "localhost", "path": "/"}
        ])

        # 1. Full Page Admin Portal on Demand & Feedback Hub
        admin_page = await auth_context.new_page()
        await admin_page.goto("http://localhost:3000/admin", wait_until="networkidle")
        await asyncio.sleep(1.5)
        demand_tab = admin_page.locator("button:has-text('Demand & Feedback')")
        if await demand_tab.count() > 0:
            await demand_tab.click()
            await asyncio.sleep(1.5)
            # Scroll down to reveal Feedback Inbox
            await admin_page.evaluate("window.scrollTo(0, 750)")
            await asyncio.sleep(1)
            await admin_page.screenshot(path=f"{ARTIFACT_DIR}/verified_admin_feedback_inbox_view.png", full_page=False)
            print("✓ Captured verified_admin_feedback_inbox_view.png")

        # 2. Capture Disconnected Pairing Modal (Mocking disconnected state in Dashboard)
        dash_page = await auth_context.new_page()
        await dash_page.goto("http://localhost:3000/dashboard", wait_until="networkidle")
        await asyncio.sleep(2)
        # Mock disconnected state in React state for screenshot
        await dash_page.evaluate("""() => {
            // Open modal and force disconnected display
            window.__forceDisconnectedModal = true;
        }""")
        # We can trigger the modal using the title or button
        li_btn = dash_page.locator("button[title*='LinkedIn Connection Status']").first
        if await li_btn.count() > 0:
            # Let's see if we can trigger the modal in a disconnected view by evaluating state or opening it
            pass

        await browser.close()
        print("Done!")

if __name__ == '__main__':
    asyncio.run(main())
