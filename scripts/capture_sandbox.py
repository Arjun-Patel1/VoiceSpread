from playwright.sync_api import sync_playwright
import time
import os

os.makedirs('screenshots', exist_ok=True)

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={'width': 1440, 'height': 960})
    page.goto('http://localhost:3000', wait_until='networkidle')
    time.sleep(3)

    # Scroll to Sandbox section
    sandbox = page.locator('#sandbox')
    if sandbox.count() > 0:
        sandbox.scroll_into_view_if_needed()
        time.sleep(2)
        page.screenshot(path='screenshots/sandbox_slide_1.png', full_page=False)
        print('Saved screenshots/sandbox_slide_1.png')

        # Click the right arrow overlay button on the slide
        next_btn = page.locator('button[aria-label="Next Slide"]')
        if next_btn.count() > 0:
            next_btn.click()
            time.sleep(1)
            page.screenshot(path='screenshots/sandbox_slide_2.png', full_page=False)
            print('Saved screenshots/sandbox_slide_2.png')

    browser.close()
    print('Done!')
