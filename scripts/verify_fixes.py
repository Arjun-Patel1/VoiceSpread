from playwright.sync_api import sync_playwright
import time
import os

artifact_dir = r"C:\Users\arjun\.gemini\antigravity\brain\6e1c6c75-ed6e-4ef9-94bc-40b9a8afe1c0"

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)

    # 1. Privacy Policy verification
    print("Testing /privacy...")
    page_privacy = browser.new_page(viewport={'width': 1280, 'height': 800})
    page_privacy.goto('http://localhost:3000/privacy', wait_until='networkidle')
    time.sleep(1)
    privacy_path = os.path.join(artifact_dir, "verified_privacy_page.png")
    page_privacy.screenshot(path=privacy_path, full_page=True)
    print(f"Saved {privacy_path}")

    # Check that 'Vokvelo' does not appear in visible text
    content_privacy = page_privacy.inner_text('body')
    assert 'Vokvelo' not in content_privacy, "Found Vokvelo in Privacy page!"
    assert 'privacy@voicespread.com' in content_privacy, "Missing privacy@voicespread.com!"
    print("✓ Privacy page verified 100% clean!")
    page_privacy.close()

    # 2. Terms of Service verification
    print("Testing /terms...")
    page_terms = browser.new_page(viewport={'width': 1280, 'height': 800})
    page_terms.goto('http://localhost:3000/terms', wait_until='networkidle')
    time.sleep(1)
    terms_path = os.path.join(artifact_dir, "verified_terms_page.png")
    page_terms.screenshot(path=terms_path, full_page=True)
    print(f"Saved {terms_path}")

    content_terms = page_terms.inner_text('body')
    assert 'Vokvelo' not in content_terms, "Found Vokvelo in Terms page!"
    assert 'legal@voicespread.com' in content_terms, "Missing legal@voicespread.com!"
    print("✓ Terms page verified 100% clean!")
    page_terms.close()

    # 3. Unauthenticated /dashboard access attempt
    print("Testing unauthenticated /dashboard access...")
    # Fresh isolated incognito context (zero cookies / zero localStorage)
    context = browser.new_context(viewport={'width': 1280, 'height': 800})
    page_dash = context.new_page()
    page_dash.goto('http://localhost:3000/dashboard', wait_until='networkidle')
    time.sleep(2)
    final_url = page_dash.url
    print(f"Final URL when navigating to /dashboard without session: {final_url}")
    assert '/login' in final_url, f"Expected redirect to /login, but stayed on {final_url}!"
    login_path = os.path.join(artifact_dir, "verified_dashboard_redirect_to_login.png")
    page_dash.screenshot(path=login_path, full_page=False)
    print(f"Saved {login_path}")
    print("✓ Route guard verified: Unauthenticated users are redirected to login!")
    page_dash.close()
    context.close()

    # 4. Landing page footer and features
    print("Testing landing page footer & bento...")
    page_home = browser.new_page(viewport={'width': 1280, 'height': 800})
    page_home.goto('http://localhost:3000', wait_until='networkidle')
    time.sleep(2)
    
    # Scroll to footer
    page_home.evaluate("window.scrollTo(0, document.body.scrollHeight)")
    time.sleep(1)
    footer_path = os.path.join(artifact_dir, "verified_landing_footer.png")
    page_home.screenshot(path=footer_path, full_page=False)
    print(f"Saved {footer_path}")
    page_home.close()

    browser.close()
    print("All live verification tests passed!")
