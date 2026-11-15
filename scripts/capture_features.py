import asyncio
from playwright.async_api import async_playwright

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        page = await browser.new_page(viewport={'width': 1440, 'height': 900})
        print("Navigating to http://localhost:3000/ ...")
        await page.goto("http://localhost:3000/", wait_until="networkidle")
        await asyncio.sleep(2)

        # 1. Capture #features (FeaturesBentoGrid)
        features_el = await page.query_selector("#features")
        if features_el:
            await features_el.scroll_into_view_if_needed()
            await asyncio.sleep(1)
            path1 = "C:/Users/arjun/.gemini/antigravity/brain/6e1c6c75-ed6e-4ef9-94bc-40b9a8afe1c0/features_bento_grid_verified.png"
            await features_el.screenshot(path=path1)
            print(f"Captured {path1}")

        # 2. Capture #capabilities-index (CapabilitiesIndex)
        cap_el = await page.query_selector("#capabilities-index")
        if cap_el:
            await cap_el.scroll_into_view_if_needed()
            await asyncio.sleep(1)
            path2 = "C:/Users/arjun/.gemini/antigravity/brain/6e1c6c75-ed6e-4ef9-94bc-40b9a8afe1c0/capabilities_index_verified.png"
            await cap_el.screenshot(path=path2)
            print(f"Captured {path2}")

        await browser.close()

if __name__ == '__main__':
    asyncio.run(main())
