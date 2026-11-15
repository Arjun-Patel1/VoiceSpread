import asyncio
from playwright.async_api import async_playwright

ADMIN_USER_ID = "cmwd3lo0n0032y5z05xmzc0sj"
ADMIN_EMAIL = "arjunpatel.shridaay@gmail.com"
ARTIFACT_DIR = "C:/Users/arjun/.gemini/antigravity/brain/6e1c6c75-ed6e-4ef9-94bc-40b9a8afe1c0"

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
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
            # Scroll down to reveal Feedback Inbox section
            inbox_elem = admin_page.locator("text=User Feedback & Feature Requests Inbox")
            await inbox_elem.scroll_into_view_if_needed()
            await asyncio.sleep(1)
            await admin_page.screenshot(path=f"{ARTIFACT_DIR}/verified_admin_feedback_cards_inbox.png", full_page=False)
            print("✓ Captured verified_admin_feedback_cards_inbox.png")

        await browser.close()

if __name__ == '__main__':
    asyncio.run(main())
