from playwright.sync_api import sync_playwright, expect

def run(playwright):
    browser = playwright.chromium.launch(headless=True)
    context = browser.new_context()
    page = context.new_page()

    # Navigate to the app
    page.goto("http://localhost:5173/")

    # Sign up
    page.get_by_role("link", name="Sign Up").click()
    page.get_by_placeholder("Email").fill("test@example.com")
    page.get_by_placeholder("******************").fill("password123")
    page.get_by_role("button", name="Sign Up").click()

    # Supabase sends a confirmation email, so for this test, we'll just go directly to login
    page.goto("http://localhost:5173/login")

    # Log in
    page.get_by_placeholder("Email").fill("test@example.com")
    page.get_by_placeholder("******************").fill("password123")
    page.get_by_role("button", name="Sign In").click()

    # Wait for navigation to the app page
    expect(page).to_have_url("http://localhost:5173/app")

    # Start and stop a session
    page.get_by_role("button", name="Start Session").click()
    page.wait_for_timeout(2000) # Simulate doing some pushups
    page.get_by_role("button", name="Stop Session").click()

    # Go to the dashboard
    page.get_by_role("link", name="Dashboard").click()
    expect(page).to_have_url("http://localhost:5173/dashboard")

    # Take a screenshot of the dashboard
    page.screenshot(path="jules-scratch/verification/verification.png")

    browser.close()

with sync_playwright() as playwright:
    run(playwright)
