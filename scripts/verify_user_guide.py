import sys
import asyncio
from playwright.async_api import async_playwright

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        page = await browser.new_page(viewport={"width": 1440, "height": 1000})

        print("1. Verifying /guide page loads...")
        res = await page.goto("http://localhost:3000/guide", wait_until="networkidle")
        assert res.status == 200, f"Expected 200, got {res.status}"
        
        title = await page.title()
        print(f"Title: {title}")
        assert "VoiceSpread User Guide" in title

        h1 = await page.locator("h1").inner_text()
        print(f"H1: {h1}")
        assert "VoiceSpread User Guide" in h1

        # Check sections exist
        sections = ["01. Quick-Start", "02. Telegram Bot", "03. Deterministic Input Limits", "04. Web Studio", "05. The Dual-Pass Anti-Slop", "06. Complete Troubleshooting FAQ"]
        for s in sections:
            count = await page.locator(f"text={s}").count()
            print(f"Section '{s}': count={count}")
            assert count > 0, f"Section {s} missing"

        # Check screenshot
        shot_path = r"C:\Users\arjun\.gemini\antigravity\brain\6e1c6c75-ed6e-4ef9-94bc-40b9a8afe1c0\verified_user_guide_hub.png"
        await page.screenshot(path=shot_path, full_page=True)
        print(f"Screenshot saved to: {shot_path}")

        print("2. Verifying /robots.txt...")
        res_robots = await page.goto("http://localhost:3000/robots.txt")
        robots_text = await page.content()
        assert "GPTBot" in robots_text
        assert "PerplexityBot" in robots_text
        print("Robots.txt verified with explicit AI user-agents.")

        print("3. Verifying /sitemap.xml...")
        res_sitemap = await page.goto("http://localhost:3000/sitemap.xml")
        sitemap_text = await page.content()
        assert "/guide" in sitemap_text
        print("Sitemap.xml verified with /guide route.")

        print("4. Verifying /llms.txt...")
        res_llms = await page.goto("http://localhost:3000/llms.txt")
        llms_text = await page.content()
        assert "VoiceSpread" in llms_text
        assert "/guide" in llms_text
        print("llms.txt verified.")

        print("5. Verifying /llms-full.txt...")
        res_llms_full = await page.goto("http://localhost:3000/llms-full.txt")
        llms_full_text = await page.content()
        assert "Troubleshooting" in llms_full_text
        print("llms-full.txt verified.")

        print("6. Verifying Homepage navbar contains Guide link...")
        await page.goto("http://localhost:3000/", wait_until="networkidle")
        guide_link = await page.locator("header nav a[href='/guide']").count()
        print(f"Homepage navbar Guide link count: {guide_link}")
        assert guide_link > 0, "Navbar guide link missing"

        print("ALL TESTS PASSED 100%!")
        await browser.close()

if __name__ == "__main__":
    asyncio.run(main())
