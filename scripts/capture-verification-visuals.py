import asyncio
from playwright.async_api import async_playwright

ARTIFACT_DIR = r"C:\Users\arjun\.gemini\antigravity\brain\6e1c6c75-ed6e-4ef9-94bc-40b9a8afe1c0"

async def capture():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        context = await browser.new_context(viewport={'width': 1440, 'height': 900})

        # Add admin authorization cookie so admin page fetches data seamlessly
        await context.add_cookies([
            {
                'name': 'voicespread_admin_key',
                'value': 'voicespread_admin_2026_secure',
                'domain': 'localhost',
                'path': '/',
            },
            {
                'name': 'voicespread_session_email',
                'value': 'arjunpatel89806@gmail.com',
                'domain': 'localhost',
                'path': '/',
            },
            {
                'name': 'voicespread_session_user_id',
                'value': 'b9fb5434-706f-4d43-bb1f-829d89ee654e',
                'domain': 'localhost',
                'path': '/',
            }
        ])

        page = await context.new_page()

        print("1. Capturing Homepage Interactive Lab with Limit Reached Modal...")
        await page.goto("http://localhost:3000", wait_until="networkidle")
        await page.evaluate("""() => {
            localStorage.setItem('voicespread_guest_generations', '2');
            document.cookie = 'voicespread_guest_gen_count=2; path=/';
        }""")
        await page.reload(wait_until="networkidle")

        limit_pill = page.locator("text=Limit reached • Unlock unlimited →").first
        if await limit_pill.is_visible():
            await limit_pill.click()
            await page.wait_for_timeout(1000)
            await page.screenshot(path=f"{ARTIFACT_DIR}/verified_guest_limit_modal.png")
            print("Saved verified_guest_limit_modal.png")

        print("2. Capturing Dashboard Header with Daily Quota Badge...")
        await page.goto("http://localhost:3000/dashboard", wait_until="networkidle")
        # Ensure client session is present in localStorage
        await page.evaluate("""() => {
            localStorage.removeItem('voicespread_logged_out');
            localStorage.setItem('voicespread_user_id', 'b9fb5434-706f-4d43-bb1f-829d89ee654e');
            localStorage.setItem('voicespread_user_email', 'arjunpatel89806@gmail.com');
            localStorage.setItem('voicespread_user_name', 'Arjun Patel');
        }""")
        await page.reload(wait_until="networkidle")
        await page.wait_for_timeout(2500)
        await page.screenshot(path=f"{ARTIFACT_DIR}/verified_dashboard_usage_badge.png")
        print("Saved verified_dashboard_usage_badge.png")

        print("3. Capturing Admin Command Panel with VoiceSpread Branding & 4 Tiers...")
        await page.goto("http://localhost:3000/admin", wait_until="networkidle")
        await page.wait_for_timeout(2500)
        await page.screenshot(path=f"{ARTIFACT_DIR}/verified_admin_rebranded_voicespread.png")
        print("Saved verified_admin_rebranded_voicespread.png")

        await browser.close()
        print("All visual verification captures complete!")

asyncio.run(capture())
