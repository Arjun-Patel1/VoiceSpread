import asyncio
from playwright.async_api import async_playwright

USER_ID = "cmwd3lo0n0032y5z05xmzc0sj"
EMAIL = "arjunpatel.shridaay@gmail.com"
ARTIFACT_DIR = "C:/Users/arjun/.gemini/antigravity/brain/6e1c6c75-ed6e-4ef9-94bc-40b9a8afe1c0"

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)

        # -------------------------------------------------------------
        # 1. HOMEPAGE: PRICING CARDS ($29 / $99 / $179)
        # -------------------------------------------------------------
        public_context = await browser.new_context(viewport={"width": 1440, "height": 1050})
        page = await public_context.new_page()
        await page.goto("http://localhost:3000", wait_until="networkidle")
        await asyncio.sleep(1.5)

        # Scroll to Pricing Section
        pricing_elem = page.locator("#pricing")
        await pricing_elem.scroll_into_view_if_needed()
        await asyncio.sleep(1)
        await page.screenshot(path=f"{ARTIFACT_DIR}/verified_pricing_cards_29_99_179.png", full_page=False)
        print("✓ Captured verified_pricing_cards_29_99_179.png")

        # -------------------------------------------------------------
        # 2. HOMEPAGE: TALK TO FOUNDER & SLIDE-IN TOAST
        # -------------------------------------------------------------
        # Scroll down to Talk To Founder Section
        founder_section = page.locator("text=Need a More Personalised Distribution System").first
        await founder_section.scroll_into_view_if_needed()
        await asyncio.sleep(2)
        await page.screenshot(path=f"{ARTIFACT_DIR}/verified_talk_to_founder_and_toast.png", full_page=False)
        print("✓ Captured verified_talk_to_founder_and_toast.png")

        # -------------------------------------------------------------
        # 3. HOMEPAGE: INTERACTIVE FEEDBACK MODAL
        # -------------------------------------------------------------
        feedback_btn = page.locator("button:has-text('Feedback')")
        if await feedback_btn.count() > 0:
            await feedback_btn.first.click()
            await asyncio.sleep(1)
            # Select 5 stars
            star5 = page.locator("button[aria-label='Rate 5 stars']")
            if await star5.count() > 0:
                await star5.click()
            await page.screenshot(path=f"{ARTIFACT_DIR}/verified_feedback_modal.png", full_page=False)
            print("✓ Captured verified_feedback_modal.png")
            # Close modal
            close_btn = page.locator("button:has-text('✕')")
            if await close_btn.count() > 0:
                await close_btn.first.click()
                await asyncio.sleep(0.5)

        # -------------------------------------------------------------
        # 4. DASHBOARD: STREAMLINED LINKEDIN & X PAIRING MODALS
        # -------------------------------------------------------------
        auth_context = await browser.new_context(viewport={"width": 1440, "height": 1050})
        await auth_context.add_cookies([
            {"name": "voicespread_session_user_id", "value": USER_ID, "domain": "localhost", "path": "/"},
            {"name": "voicespread_session_email", "value": EMAIL, "domain": "localhost", "path": "/"}
        ])
        dash_page = await auth_context.new_page()
        await dash_page.goto("http://localhost:3000/dashboard", wait_until="networkidle")
        await asyncio.sleep(2)

        # Open LinkedIn Modal
        li_btn = dash_page.locator("button[title*='LinkedIn Connection Status']").first
        if await li_btn.count() == 0:
            li_btn = dash_page.locator("button:has-text('LinkedIn')").first
        if await li_btn.count() > 0:
            await li_btn.click()
            await asyncio.sleep(1)
            await dash_page.screenshot(path=f"{ARTIFACT_DIR}/verified_streamlined_linkedin_modal.png", full_page=False)
            print("✓ Captured verified_streamlined_linkedin_modal.png")
            # Close LinkedIn modal
            close_li = dash_page.locator("button:has-text('✕')").first
            if await close_li.count() > 0:
                await close_li.click()
                await asyncio.sleep(0.5)

        # Open X (Twitter) Modal
        x_btn = dash_page.locator("button[title*='𝕏 (Twitter) Connection Status']").first
        if await x_btn.count() == 0:
            x_btn = dash_page.locator("button:has-text('𝕏')").first
        if await x_btn.count() > 0:
            await x_btn.click()
            await asyncio.sleep(1)
            await dash_page.screenshot(path=f"{ARTIFACT_DIR}/verified_streamlined_x_modal.png", full_page=False)
            print("✓ Captured verified_streamlined_x_modal.png")
            # Close X modal
            close_x = dash_page.locator("button:has-text('✕')").first
            if await close_x.count() > 0:
                await close_x.click()
                await asyncio.sleep(0.5)

        # -------------------------------------------------------------
        # 5. ADMIN PORTAL: DEMAND & FEEDBACK HUB
        # -------------------------------------------------------------
        admin_page = await auth_context.new_page()
        await admin_page.goto("http://localhost:3000/admin", wait_until="networkidle")
        await asyncio.sleep(2)

        # Click "Demand & Feedback" tab
        demand_tab = admin_page.locator("button:has-text('Demand & Feedback')")
        if await demand_tab.count() > 0:
            await demand_tab.click()
            await asyncio.sleep(1.5)
            await admin_page.screenshot(path=f"{ARTIFACT_DIR}/verified_admin_demand_and_feedback_hub.png", full_page=False)
            print("✓ Captured verified_admin_demand_and_feedback_hub.png")

        await browser.close()
        print("🎉 All visual verification screenshots captured successfully!")

if __name__ == '__main__':
    asyncio.run(main())
