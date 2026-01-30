from playwright.sync_api import sync_playwright, expect
import requests
import time
import subprocess
import os
import signal
import sys

def verify_fix():
    # Kill any existing server on 8000
    os.system("kill $(lsof -t -i :8000) 2>/dev/null || true")

    # Start backend server
    print("Starting backend server...")
    server_process = subprocess.Popen(
        ["python", "backend/server.py"],
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        cwd=os.getcwd()
    )

    try:
        # Wait for server to start
        print("Waiting for server to start...")
        time.sleep(8)

        # Verify Frontend Loading
        print("Verifying frontend...")
        with sync_playwright() as p:
            browser = p.chromium.launch(headless=True)
            page = browser.new_page()

            # Listen for console logs
            page.on("console", lambda msg: print(f"BROWSER CONSOLE: {msg.type}: {msg.text}"))
            page.on("pageerror", lambda err: print(f"BROWSER ERROR: {err}"))

            try:
                # Go to app
                page.goto("http://localhost:8000/")

                # Expect title
                expect(page).to_have_title("AgentEvolver Dashboard")
                print("✅ Frontend Loaded: Title matched")

                # Wait for potential errors
                page.wait_for_timeout(5000)

                # Take screenshot
                page.screenshot(path="verification/verification.png")
                print("📸 Screenshot taken at verification/verification.png")
            except Exception as e:
                print(f"❌ Playwright Error: {e}")
            finally:
                browser.close()

    finally:
        print("Stopping server...")
        server_process.terminate()
        try:
            server_process.wait(timeout=5)
        except:
            server_process.kill()

if __name__ == "__main__":
    verify_fix()
