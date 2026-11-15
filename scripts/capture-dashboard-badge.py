import asyncio
from playwright.async_api import async_playwright

ARTIFACT_DIR = r"C:\Users\arjun\.gemini\antigravity\brain\6e1c6c75-ed6e-4ef9-94bc-40b9a8afe1c0"
USER_ID = "cmwh2eww3005yy5f8iun0aihf"
USER_EMAIL = "arjunpatel89806@gmail.com"

async def capture():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        context = await browser.new_context(viewport={'width': 1440, 'height': 900})

        # Add cookies for session continuity
        await context.add_cookies([
            {
                'name': 'voicespread_session_email',
                'value': USER_EMAIL,
                'url': 'http://localhost:3000',
            },
            {
                'name': 'voicespread_session_user_id',
                'value': USER_ID,
                'url': 'http://localhost:3000',
            }
        ])

        # Add init script to pre-populate localStorage before any page script executes
        await context.add_init_script(f"""
            localStorage.removeItem('voicespread_logged_out');
            localStorage.setItem('voicespread_user_id', '{USER_ID}');
            localStorage.setItem('voicespread_user_email', '{USER_EMAIL}');
            localStorage.setItem('voicespread_user_name', 'Arjun Patel');
        """)

        page = await context.new_page()

        page.on("console", lambda msg: print(f"BROWSER CONSOLE [{msg.type}]: {msg.text}"))
        async def on_response(response):
            if "/api/" in response.url:
                try:
                    text = await response.text()
                    print(f"API RESPONSE: {response.url} [{response.status}] => {text[:150]}")
                except:
                    pass
        page.on("response", on_response)

        print("Navigating to Dashboard...")
        await page.goto(f"http://localhost:3000/dashboard?userId={USER_ID}&email={USER_EMAIL}", wait_until="domcontentloaded")
        await page.wait_for_timeout(4000)
        await page.screenshot(path=f"{ARTIFACT_DIR}/verified_dashboard_usage_badge.png")
        print("Saved verified_dashboard_usage_badge.png")

        await browser.close()

asyncio.run(capture())
