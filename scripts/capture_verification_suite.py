import asyncio
from playwright.async_api import async_playwright

USER_ID = "cmwd3lo0n0032y5z05xmzc0sj"
EMAIL = "arjunpatel.shridaay@gmail.com"
ARTIFACT_DIR = "C:/Users/arjun/.gemini/antigravity/brain/6e1c6c75-ed6e-4ef9-94bc-40b9a8afe1c0"

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        context = await browser.new_context(viewport={"width": 1440, "height": 1100})
        await context.add_cookies([
            {"name": "voicespread_session_user_id", "value": USER_ID, "domain": "localhost", "path": "/"},
            {"name": "voicespread_session_email", "value": EMAIL, "domain": "localhost", "path": "/"}
        ])

        # 1. Capture Dashboard Header & Review Queue
        page = await context.new_page()
        await page.goto("http://localhost:3000/dashboard", wait_until="networkidle")
        await asyncio.sleep(2)
        await page.screenshot(path=f"{ARTIFACT_DIR}/verified_dashboard_tri_engine_header.png", full_page=False)
        print("Captured dashboard header & queue.")

        # 2. Capture Autopilot Engine Settings (Tri-Engine Controls)
        await page.click("button:has-text('Autopilot Engine Settings')")
        await asyncio.sleep(1.5)
        await page.screenshot(path=f"{ARTIFACT_DIR}/verified_dashboard_tri_engine_settings.png", full_page=False)
        print("Captured Tri-Engine Autopilot settings.")

        # 3. Capture Visual & Post Studio (Editor)
        # Fetch latest post ID
        latest_post_id = await page.evaluate("""async () => {
            const res = await fetch('/api/posts?limit=1');
            const data = await res.json();
            return data.posts && data.posts[0] ? data.posts[0].id : null;
        }""")
        if latest_post_id:
            await page.goto(f"http://localhost:3000/editor/{latest_post_id}", wait_until="networkidle")
            await asyncio.sleep(2)
            await page.screenshot(path=f"{ARTIFACT_DIR}/verified_editor_destination_selector.png", full_page=False)
            print("Captured editor destination selector.")

        # 4. Capture Signed-Out Landing Page State
        signed_out_context = await browser.new_context(viewport={"width": 1440, "height": 900})
        so_page = await signed_out_context.new_page()
        await so_page.goto("http://localhost:3000", wait_until="networkidle")
        await asyncio.sleep(1.5)
        await so_page.screenshot(path=f"{ARTIFACT_DIR}/verified_signed_out_landing.png", full_page=False)
        print("Captured signed out landing page.")

        # 5. Capture Privacy Page (VoiceSpread branding, clean GDPR/deletion policy)
        await so_page.goto("http://localhost:3000/privacy", wait_until="networkidle")
        await asyncio.sleep(1)
        await so_page.screenshot(path=f"{ARTIFACT_DIR}/verified_privacy_page_final.png", full_page=False)
        print("Captured final privacy page.")

        await browser.close()

if __name__ == '__main__':
    asyncio.run(main())
