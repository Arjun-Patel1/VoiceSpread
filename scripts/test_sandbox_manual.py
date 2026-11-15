from playwright.sync_api import sync_playwright
import time
import os

os.makedirs('screenshots/manual_test', exist_ok=True)

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={'width': 1440, 'height': 960})
    page.goto('http://localhost:3000', wait_until='networkidle')
    time.sleep(2)

    # 1. Scroll to sandbox
    sandbox = page.locator('#sandbox')
    sandbox.scroll_into_view_if_needed()
    time.sleep(1)

    # 2. Test Preset: Click Resend
    print('Testing Resend Preset click...')
    resend_btn = page.locator('button:has-text("Resend")')
    resend_btn.click()
    time.sleep(3)
    page.screenshot(path='screenshots/manual_test/01_resend_preset.png')
    print('Saved 01_resend_preset.png')

    # 3. Test Custom Input: PostHog
    print('Testing Custom Input generation...')
    url_input = page.locator('input[type="url"]')
    prompt_input = page.locator('input[type="text"][placeholder*="Rough spoken rant"]')
    submit_btn = page.locator('button:has-text("Audit & Generate")')

    url_input.fill('https://posthog.com')
    prompt_input.fill('Why product engineers need direct SQL and session replays instead of vanity pageviews')
    time.sleep(0.5)
    submit_btn.click()

    print('Submitted custom generation, waiting for completion...')
    # wait for button to return to normal or for new content
    time.sleep(8)
    page.screenshot(path='screenshots/manual_test/02_posthog_custom.png')
    print('Saved 02_posthog_custom.png')

    browser.close()
    print('Manual Playwright test finished!')

