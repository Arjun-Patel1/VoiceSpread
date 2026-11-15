import asyncio
from playwright.async_api import async_playwright

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        context = await browser.new_context(viewport={'width': 1440, 'height': 900})
        
        user_id = 'cmwh2eww3005yy5f8iun0aihf'
        user_email = 'arjunpatel89806@gmail.com'

        # Set all 4 session cookies
        await context.add_cookies([
            {'name': 'voicespread_session_email', 'value': user_email, 'domain': 'localhost', 'path': '/'},
            {'name': 'voicespread_session_user_id', 'value': user_id, 'domain': 'localhost', 'path': '/'},
            {'name': 'vokvelo_session_email', 'value': user_email, 'domain': 'localhost', 'path': '/'},
            {'name': 'vokvelo_session_user_id', 'value': user_id, 'domain': 'localhost', 'path': '/'},
        ])
        
        page = await context.new_page()
        # Set localStorage session
        await page.goto('http://localhost:3000/', wait_until='domcontentloaded')
        await page.evaluate(f'''() => {{
            localStorage.setItem('voicespread_session', JSON.stringify({{
                userId: '{user_id}',
                email: '{user_email}',
                tier: 'PRO',
                role: 'USER',
                name: 'Arjun Patel'
            }}));
        }}''')

        # Navigate to Dashboard
        await page.goto('http://localhost:3000/dashboard', wait_until='domcontentloaded')
        await page.wait_for_timeout(4000)
        
        await page.screenshot(path='C:/Users/arjun/.gemini/antigravity/brain/6e1c6c75-ed6e-4ef9-94bc-40b9a8afe1c0/verified_dashboard_funnel_badges.png', full_page=False)
        print('Saved verified_dashboard_funnel_badges.png')

        await browser.close()

asyncio.run(main())
