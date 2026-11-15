import asyncio
from playwright.async_api import async_playwright

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        context = await browser.new_context(viewport={"width": 1440, "height": 1200})
        await context.add_cookies([
            {"name": "voicespread_session_user_id", "value": "cmwd3lo0n0032y5z05xmzc0sj", "domain": "localhost", "path": "/"},
            {"name": "voicespread_session_email", "value": "arjunpatel.shridaay@gmail.com", "domain": "localhost", "path": "/"}
        ])
        page = await context.new_page()
        await page.goto("http://localhost:3000/dashboard", wait_until="networkidle")
        await asyncio.sleep(1)
        # Click on Autopilot Engine Settings tab
        await page.click("button:has-text('Autopilot Engine Settings')")
        await asyncio.sleep(1.5)
        path = "C:/Users/arjun/.gemini/antigravity/brain/6e1c6c75-ed6e-4ef9-94bc-40b9a8afe1c0/autopilot_settings_verified.png"
        await page.screenshot(path=path, full_page=False)
        print("Settings captured to:", path)
        await browser.close()

if __name__ == '__main__':
    asyncio.run(main())
