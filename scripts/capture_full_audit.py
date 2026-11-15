from playwright.sync_api import sync_playwright
import time
import os

os.makedirs('screenshots/audit', exist_ok=True)

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={'width': 1440, 'height': 900})
    page.goto('http://localhost:3000', wait_until='networkidle')
    time.sleep(3)

    # 1. Hero & Navbar
    page.screenshot(path='screenshots/audit/01_hero.png')
    print('Saved 01_hero.png')

    # 2. Sandbox Lab with audio player
    sandbox = page.locator('#sandbox')
    if sandbox.count() > 0:
        sandbox.scroll_into_view_if_needed()
        time.sleep(2)
        # click play audio button to test interactive state
        play_btn = page.locator('button[aria-label="Play Voice Note"]')
        if play_btn.count() > 0:
            play_btn.click()
            time.sleep(0.5)
        page.screenshot(path='screenshots/audit/02_sandbox.png')
        print('Saved 02_sandbox.png')

    # 3. Social Proof Receipts
    proof = page.locator('#proof')
    if proof.count() > 0:
        proof.scroll_into_view_if_needed()
        time.sleep(1)
        page.screenshot(path='screenshots/audit/03_proof.png')
        print('Saved 03_proof.png')

    # 4. Living Playgrounds
    playgrounds = page.locator('#playgrounds')
    if playgrounds.count() > 0:
        playgrounds.scroll_into_view_if_needed()
        time.sleep(1)
        page.screenshot(path='screenshots/audit/04_playgrounds.png')
        print('Saved 04_playgrounds.png')

    # 5. Pricing
    pricing = page.locator('#pricing')
    if pricing.count() > 0:
        pricing.scroll_into_view_if_needed()
        time.sleep(1)
        page.screenshot(path='screenshots/audit/05_pricing.png')
        print('Saved 05_pricing.png')

    # 6. FAQ & Final Banner
    faq = page.locator('#faq')
    if faq.count() > 0:
        faq.scroll_into_view_if_needed()
        time.sleep(1)
        page.screenshot(path='screenshots/audit/06_faq_and_banner.png')
        print('Saved 06_faq_and_banner.png')

    browser.close()
    print('All audit screenshots captured successfully!')

