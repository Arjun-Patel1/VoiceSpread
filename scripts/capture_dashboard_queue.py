import asyncio
from playwright.async_api import async_playwright

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        context = await browser.new_context(viewport={'width': 1440, 'height': 900})
        await context.add_cookies([
            {
                'name': 'voicespread_session_user_id',
                'value': 'cmwd3lo0n0032y5z05xmzc0sj',
                'domain': 'localhost',
                'path': '/',
            },
            {
                'name': 'voicespread_session_email',
                'value': 'arjunpatel.shridaay@gmail.com',
                'domain': 'localhost',
                'path': '/',
            },
        ])
        page = await context.new_page()
        print("Navigating to http://localhost:3000/dashboard ...")
        await page.goto("http://localhost:3000/dashboard", wait_until="networkidle")
        await asyncio.sleep(2)
        
        screenshot_path = "C:/Users/arjun/.gemini/antigravity/brain/6e1c6c75-ed6e-4ef9-94bc-40b9a8afe1c0/autopilot_review_queue_verified.png"
        await page.screenshot(path=screenshot_path, full_page=False)
        print(f"Screenshot saved to {screenshot_path}")
        await browser.close()

if __name__ == '__main__':
    asyncio.run(main())
