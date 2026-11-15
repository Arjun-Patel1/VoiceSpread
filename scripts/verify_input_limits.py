import asyncio
import os
import json
import urllib.request
import urllib.error
from playwright.async_api import async_playwright

def test_api_post_generate_limits():
    print("\n--- [Test 1] Testing /api/posts/generate Backend Limits ---")
    
    url = "http://localhost:3000/api/posts/generate"
    long_text = " ".join(["word"] * 125)  # 125 words > 100 limit
    
    # 1. Test Text Over Limit
    payload = json.dumps({
        "promptText": long_text,
        "promptSource": "TEXT",
        "targetPlatform": "LINKEDIN"
    }).encode("utf-8")
    
    req = urllib.request.Request(url, data=payload, headers={"Content-Type": "application/json"})
    try:
        urllib.request.urlopen(req)
        assert False, "Should have thrown HTTP 400 for 125-word text input!"
    except urllib.error.HTTPError as e:
        body = json.loads(e.read().decode("utf-8"))
        print(f"  ✓ Rejected 125-word text with status {e.code}: {body.get('error')}")
        assert e.code == 400
        assert "exceeds limit" in body.get("error", "").lower()

    # 2. Test Voice Source Allows up to 450 words
    voice_text = " ".join(["architect"] * 200) # 200 words is valid for voice (< 450)
    payload_voice = json.dumps({
        "promptText": voice_text,
        "promptSource": "VOICE",
        "targetPlatform": "LINKEDIN"
    }).encode("utf-8")
    
    req_voice = urllib.request.Request(url, data=payload_voice, headers={"Content-Type": "application/json"})
    try:
        # Without auth cookie it will return 401 or proceed past limit validation
        urllib.request.urlopen(req_voice)
    except urllib.error.HTTPError as e:
        body = json.loads(e.read().decode("utf-8"))
        print(f"  ✓ Voice with 200 words passed word-limit gate (result: {e.code} {body.get('error')})")
        # Ensure it was NOT rejected for word limit
        assert "exceeds" not in body.get("error", "").lower()

async def test_dashboard_ui_limits():
    print("\n--- [Test 2] Testing Dashboard UI Live Word Counter & Enforcement ---")
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        context = await browser.new_context(viewport={'width': 1440, 'height': 900})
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

        # Locate textarea
        textarea = page.locator('textarea[placeholder*="Speak a voice memo"]').first
        assert await textarea.count() > 0, "Quick Studio textarea not found!"

        # Clear textarea
        await textarea.fill("")
        await page.wait_for_timeout(300)

        # Check initial word count badge
        counter_badge = page.locator('text=0/100 words').first
        assert await counter_badge.count() > 0, "Counter badge 0/100 words missing!"
        print("  ✓ Found initial word counter badge: '0/100 words (~1/5 sentences)'")

        # Type 40 words (valid)
        valid_take = "Premature abstraction kills velocity. We rewrote our entire microservice architecture into a single monolithic Postgres database. Latency dropped by 4x, developer velocity tripled, and AWS infrastructure costs shrank from $14k/mo to $1.2k/mo. Stop building for hypothetical scale before product-market fit."
        await textarea.fill(valid_take)
        await page.wait_for_timeout(500)

        valid_badge = page.locator('text=/100 words').first
        valid_text = await valid_badge.text_content()
        print(f"  ✓ Under limit badge: '{valid_text.strip()}'")

        gen_btn = page.locator('button:has-text("Generate Post")').first
        is_disabled = await gen_btn.is_disabled()
        print(f"  ✓ Generate Post button is enabled for valid take: {not is_disabled}")
        assert not is_disabled, "Button should be enabled for valid 40-word take!"

        # Fill with 120 words (over limit)
        over_take = " ".join(["velocity"] * 120)
        await textarea.fill(over_take)
        await page.wait_for_timeout(500)

        over_badge = page.locator('text=120/100 words').first
        assert await over_badge.count() > 0, "Over-limit badge not rendered!"
        print("  ✓ Found over-limit badge: '120/100 words'")

        limit_warning = page.locator('text=Exceeds limit by 20 words').first
        assert await limit_warning.count() > 0, "Exceeds limit warning message missing!"
        print("  ✓ Found warning: '🛑 Exceeds limit by 20 words. Please trim to 100 words.'")

        # Check button disabled state
        is_disabled_over = await gen_btn.is_disabled()
        print(f"  ✓ Generate Post button is disabled when over limit: {is_disabled_over}")
        assert is_disabled_over, "Button should be DISABLED when text exceeds 100 words!"

        # Capture Screenshot
        art_path = r'C:\Users\arjun\.gemini\antigravity\brain\6e1c6c75-ed6e-4ef9-94bc-40b9a8afe1c0\verified_input_limits_dashboard.png'
        await page.screenshot(path=art_path, clip={'x': 150, 'y': 250, 'width': 1140, 'height': 500})
        print(f"  📸 Captured {art_path}")

        await browser.close()

if __name__ == '__main__':
    test_api_post_generate_limits()
    asyncio.run(test_dashboard_ui_limits())
    print("\n==================================================================")
    print("🎉 ALL INPUT LIMIT AUDITS PASSED WITH 100% ACCURACY!")
    print("==================================================================")
