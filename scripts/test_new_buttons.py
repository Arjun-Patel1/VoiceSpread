import asyncio
import os
from playwright.async_api import async_playwright

async def verify_new_buttons():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        context = await b.new_context(viewport={'width': 1440, 'height': 900})
        user_id = 'cmwh2eww3005yy5f8iun0aihf'
        user_email = 'arjunpatel89806@gmail.com'
        
        await context.add_cookies([
            {'name': 'voicespread_session_email', 'value': user_email, 'domain': 'localhost', 'path': '/'},
            {'name': 'voicespread_session_user_id', 'value': user_id, 'domain': 'localhost', 'path': '/'},
            {'name': 'vokvelo_session_email', 'value': user_email, 'domain': 'localhost', 'path': '/'},
            {'name': 'vokvelo_session_user_id', 'value': user_id, 'domain': 'localhost', 'path': '/'},
        ])
        
        page = await context.new_page()
        await page.goto('http://localhost:3000/dashboard', wait_until='domcontentloaded')
        await page.evaluate(f'''() => {{
            localStorage.setItem('voicespread_session', JSON.stringify({{
                userId: '{user_id}',
                email: '{user_email}',
                tier: 'PRO',
                role: 'USER',
                name: 'Arjun Patel'
            }}));
        }}''')
        await page.goto('http://localhost:3000/dashboard', wait_until='networkidle')
        await page.wait_for_timeout(2000)

        # Check Ping to Phone Button
        ping_btn = page.locator('button:has-text("Ping to Phone")').first
        has_ping = await ping_btn.count() > 0
        print(f"✓ Ping to Phone button rendered on review cards: {has_ping}")
        assert has_ping, "Ping to Phone button missing!"

        # Check Schedule Drop Button on Empty Slots
        sched_btn = page.locator('button:has-text("+ Schedule Drop")').first
        has_sched = await sched_btn.count() > 0
        print(f"✓ + Schedule Drop button rendered on open calendar slots: {has_sched}")
        assert has_sched, "+ Schedule Drop button missing!"

        # Click Schedule Drop button
        await sched_btn.click()
        await page.wait_for_timeout(1000)
        print("✓ Clicked + Schedule Drop button successfully!")

        # Take screenshot of the entire dashboard with these new features active
        art_path = r'C:\Users\arjun\.gemini\antigravity\brain\6e1c6c75-ed6e-4ef9-94bc-40b9a8afe1c0\dash_10_out_of_10_verification.png'
        await page.screenshot(path=art_path, full_page=True)
        print(f"📸 Captured {art_path}")
        await b.close()

if __name__ == '__main__':
    asyncio.run(verify_new_buttons())
