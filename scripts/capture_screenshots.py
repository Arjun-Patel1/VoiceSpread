from playwright.sync_api import sync_playwright
import time
import os

os.makedirs('screenshots', exist_ok=True)

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)

    # 1. Desktop 1440x900 at peak moment (t = 5.5s)
    print('Capturing 1440x900 desktop hero...')
    page_desktop = browser.new_page(viewport={'width': 1440, 'height': 900})
    page_desktop.goto('http://localhost:3000', wait_until='networkidle')
    # Wait 5.5 seconds so slides are fully fanned out and planes are in flight
    time.sleep(5.5)
    page_desktop.screenshot(path='screenshots/hero_1440x900.png', full_page=False)
    print('Saved screenshots/hero_1440x900.png')

    # Scroll to Director Companion
    director_section = page_desktop.locator('text=Watch Your Spoken Takes Pass the Critic Gate')
    if director_section.count() > 0:
        director_section.scroll_into_view_if_needed()
        time.sleep(2)
        page_desktop.screenshot(path='screenshots/director_companion_desktop.png', full_page=False)
        print('Saved screenshots/director_companion_desktop.png')

    page_desktop.close()

    # 2. Mobile 390x844 at peak moment (t = 5.5s)
    print('Capturing 390x844 mobile hero...')
    page_mobile = browser.new_page(viewport={'width': 390, 'height': 844})
    page_mobile.goto('http://localhost:3000', wait_until='networkidle')
    time.sleep(5.5)
    page_mobile.screenshot(path='screenshots/hero_390x844.png', full_page=False)
    print('Saved screenshots/hero_390x844.png')
    page_mobile.close()

    browser.close()
    print('All screenshots captured successfully!')
