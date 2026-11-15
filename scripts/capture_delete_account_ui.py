from playwright.sync_api import sync_playwright
import time
import os

artifact_dir = r"C:\Users\arjun\.gemini\antigravity\brain\6e1c6c75-ed6e-4ef9-94bc-40b9a8afe1c0"

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    context = browser.new_context(viewport={'width': 1280, 'height': 850})

    # Set active session cookie for Arjun's account
    context.add_cookies([
        {'name': 'voicespread_session_user_id', 'value': 'cmwd3lo0n0032y5z05xmzc0sj', 'path': '/', 'domain': 'localhost'},
        {'name': 'voicespread_session_email', 'value': 'arjunpatel.shridaay@gmail.com', 'path': '/', 'domain': 'localhost'},
    ])

    page = context.new_page()
    print("Navigating to dashboard...")
    page.goto('http://localhost:3000/dashboard', wait_until='networkidle')
    time.sleep(2)

    # 1. Switch to BrandBrain tab
    print("Clicking BrandBrain tab...")
    page.locator('button:has-text("BrandBrain & DNA")').click()
    time.sleep(1)

    # 2. Scroll to Danger Zone card
    print("Scrolling to Danger Zone card...")
    danger_zone = page.locator('text=Danger Zone: Delete Account')
    danger_zone.scroll_into_view_if_needed()
    time.sleep(1)
    dz_path = os.path.join(artifact_dir, "verified_danger_zone_card.png")
    page.screenshot(path=dz_path, full_page=False)
    print(f"Saved {dz_path}")

    # 3. Click Delete Account... to open modal
    print("Opening Delete Account modal...")
    del_btn = page.locator('button:has-text("Delete Account...")')
    del_btn.click()
    time.sleep(1)

    modal_path = os.path.join(artifact_dir, "verified_delete_account_modal.png")
    page.screenshot(path=modal_path, full_page=False)
    print(f"Saved {modal_path}")

    # 4. Type DELETE into verification input
    print("Typing confirmation...")
    input_box = page.locator('input[placeholder*="DELETE"]')
    input_box.fill('DELETE')
    time.sleep(0.5)

    modal_ready_path = os.path.join(artifact_dir, "verified_delete_account_modal_ready.png")
    page.screenshot(path=modal_ready_path, full_page=False)
    print(f"Saved {modal_ready_path}")

    browser.close()
    print("All UI Captures completed successfully!")
