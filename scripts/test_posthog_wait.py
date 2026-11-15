from playwright.sync_api import sync_playwright
import time

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={'width': 1440, 'height': 960})
    page.goto('http://localhost:3000', wait_until='networkidle')
    time.sleep(2)

    page.locator('#sandbox').scroll_into_view_if_needed()
    time.sleep(1)

    url_input = page.locator('input[type="url"]')
    prompt_input = page.locator('input[type="text"][placeholder*="Rough spoken rant"]')
    submit_btn = page.locator('button:has-text("Audit & Generate")')

    url_input.fill('https://posthog.com')
    prompt_input.fill('Why product engineers need direct SQL and session replays instead of vanity pageviews')
    submit_btn.click()

    print('Waiting for synthesis to finish...')
    # wait until button text is back to "Audit & Generate"
    page.wait_for_selector('button:has-text("Audit & Generate")', timeout=30000)
    time.sleep(1)
    page.screenshot(path='screenshots/manual_test/03_posthog_done.png')
    print('Saved 03_posthog_done.png!')

    browser.close()

