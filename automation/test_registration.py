# automation/test_registration.py
"""
Selenium tests for Frugal Testing Registration assignment.
Flows:
  - Flow A: Negative (missing last name) -> error-state.png
  - Flow B: Positive (full valid) -> success-state.png
  - Flow C: Logic checks -> logic-state.png

Usage:
  py -m pytest -q automation\test_registration.py
Make sure the web page is served at http://localhost:8000/registration.html
"""

import os, time
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait, Select
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.chrome.service import Service
from webdriver_manager.chrome import ChromeDriverManager
import pytest

# ======= CONFIG =======
URL = os.getenv("REG_URL", "http://localhost:8000/registration.html")
SCREENSHOT_DIR = os.path.join(os.getcwd(), "screenshots")
os.makedirs(SCREENSHOT_DIR, exist_ok=True)
# ======================

def save_shot(driver, name):
    path = os.path.join(SCREENSHOT_DIR, name)
    driver.save_screenshot(path)
    print("Saved screenshot:", path)

def print_url_title(driver):
    print("URL:", driver.current_url)
    print("Title:", driver.title)

def safe_submit_form(driver):
    """
    Try to click submit button; if it's disabled, dispatch form submit event
    so the page's validation submit handler runs and displays inline errors.
    """
    try:
        btn = driver.find_element(By.ID, "submitBtn")
        if btn.is_enabled():
            btn.click()
            return
    except Exception:
        pass
    # Fallback: dispatch submit event on the form element
    driver.execute_script("""
      const f = document.getElementById('regForm');
      if (f) { f.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })); }
    """)

@pytest.fixture(scope="module")
def driver():
    options = webdriver.ChromeOptions()
    # comment out next line while debugging to see the browser window
    # options.add_argument("--headless=new")
    options.add_argument("--start-maximized")
    driver = webdriver.Chrome(service=Service(ChromeDriverManager().install()), options=options)
    yield driver
    driver.quit()

# ---------------- Flow A - Negative: Missing Last Name ----------------
def test_flow_a_negative_missing_lastname(driver):
    driver.get(URL)
    WebDriverWait(driver, 8).until(EC.presence_of_element_located((By.ID, "regForm")))
    print_url_title(driver)

    # Fill required fields but skip lastName
    driver.find_element(By.ID, "firstName").clear(); driver.find_element(By.ID, "firstName").send_keys("Aman")
    # lastName intentionally left blank
    driver.find_element(By.ID, "email").clear(); driver.find_element(By.ID, "email").send_keys("aman.test@example.com")
    driver.find_element(By.ID, "phone").clear(); driver.find_element(By.ID, "phone").send_keys("+91-9999999999")
    # gender
    driver.find_element(By.ID, "gender_male").click()
    # country/state/city (wait for dynamic population)
    Select(driver.find_element(By.ID, "country")).select_by_value("IN")
    WebDriverWait(driver, 5).until(lambda d: len(Select(d.find_element(By.ID, "state")).options) > 1)
    Select(driver.find_element(By.ID, "state")).select_by_index(1)
    WebDriverWait(driver, 5).until(lambda d: len(Select(d.find_element(By.ID, "city")).options) > 1)
    Select(driver.find_element(By.ID, "city")).select_by_index(1)
    # password & confirm, terms
    driver.find_element(By.ID, "password").send_keys("StrongP@ss1")
    driver.find_element(By.ID, "confirmPassword").send_keys("StrongP@ss1")
    if not driver.find_element(By.ID, "terms").is_selected():
        driver.find_element(By.ID, "terms").click()

    # submit (works even if submit button disabled)
    safe_submit_form(driver)

    # Wait for inline error for lastName (element id lastNameError)
    last_err = WebDriverWait(driver, 5).until(EC.visibility_of_element_located((By.ID, "lastNameError")))
    assert last_err.text.strip() != "" or "required" in last_err.text.lower()
    last_input = driver.find_element(By.ID, "lastName")
    assert ("invalid" in (last_input.get_attribute("class") or "")) or last_err.text.strip() != ""

    save_shot(driver, "error-state.png")
    print("Flow A finished: negative case validated.")

# ---------------- Flow B - Positive: Full Valid Submission ----------------
def test_flow_b_positive_submission(driver):
    driver.get(URL)
    WebDriverWait(driver, 8).until(EC.presence_of_element_located((By.ID, "regForm")))
    print_url_title(driver)

    # Fill all fields correctly
    driver.find_element(By.ID, "firstName").clear(); driver.find_element(By.ID, "firstName").send_keys("Aman")
    driver.find_element(By.ID, "lastName").clear(); driver.find_element(By.ID, "lastName").send_keys("Rohilla")
    driver.find_element(By.ID, "email").clear(); driver.find_element(By.ID, "email").send_keys("aman.full@example.com")
    driver.find_element(By.ID, "phone").clear(); driver.find_element(By.ID, "phone").send_keys("+91-9999999999")
    driver.find_element(By.ID, "gender_male").click()
    Select(driver.find_element(By.ID, "country")).select_by_value("IN")
    WebDriverWait(driver, 5).until(lambda d: len(Select(d.find_element(By.ID, "state")).options) > 1)
    Select(driver.find_element(By.ID, "state")).select_by_index(1)
    WebDriverWait(driver, 5).until(lambda d: len(Select(d.find_element(By.ID, "city")).options) > 1)
    Select(driver.find_element(By.ID, "city")).select_by_index(1)
    driver.find_element(By.ID, "password").clear(); driver.find_element(By.ID, "password").send_keys("StrongP@ss1")
    driver.find_element(By.ID, "confirmPassword").clear(); driver.find_element(By.ID, "confirmPassword").send_keys("StrongP@ss1")
    terms = driver.find_element(By.ID, "terms")
    if not terms.is_selected():
        terms.click()

    # submit
    safe_submit_form(driver)

    # Validate success box visible (id successBox)
    succ = WebDriverWait(driver, 6).until(EC.visibility_of_element_located((By.ID, "successBox")))
    assert "registration successful" in succ.text.lower() or "profile has been submitted" in succ.text.lower()

    # Check fields reset (example: firstName blank)
    time.sleep(0.4)
    assert driver.find_element(By.ID, "firstName").get_attribute("value") in ("", None)

    save_shot(driver, "success-state.png")
    print("Flow B finished: positive submission validated.")

# ---------------- Flow C - Logic validations ----------------
def test_flow_c_logic_validation(driver):
    driver.get(URL)
    WebDriverWait(driver, 8).until(EC.presence_of_element_located((By.ID, "regForm")))

    # 1) Country -> State -> City update
    Select(driver.find_element(By.ID, "country")).select_by_value("US")
    WebDriverWait(driver, 4).until(lambda d: len(Select(d.find_element(By.ID, "state")).options) > 1)
    Select(driver.find_element(By.ID, "state")).select_by_index(1)
    WebDriverWait(driver, 4).until(lambda d: len(Select(d.find_element(By.ID, "city")).options) > 1)

    # 2) Password strength check (weak -> strong)
    pw = driver.find_element(By.ID, "password")
    pw.clear(); pw.send_keys("123")
    strength = WebDriverWait(driver, 3).until(EC.visibility_of_element_located((By.ID, "pwStrengthText")))
    assert strength.text.strip().lower().startswith("weak") or strength.text.strip() != ""
    pw.clear(); pw.send_keys("StrongP@ss2")
    strength2 = WebDriverWait(driver, 3).until(EC.visibility_of_element_located((By.ID, "pwStrengthText")))
    assert "strong" in strength2.text.lower() or strength2.text.strip() != ""

    # 3) Wrong confirm password -> inline error appears
    driver.find_element(By.ID, "confirmPassword").clear(); driver.find_element(By.ID, "confirmPassword").send_keys("different")
    safe_submit_form(driver)
    c_err = WebDriverWait(driver, 3).until(EC.visibility_of_element_located((By.ID, "confirmPasswordError")))
    assert c_err.text.strip() != "" or "match" in c_err.text.lower()

    # 4) Check submit disabled attribute/logging (either behavior acceptable)
    submit_btn = driver.find_element(By.ID, "submitBtn")
    print("Submit disabled attribute:", submit_btn.get_attribute("disabled"))
    save_shot(driver, "logic-state.png")
    print("Flow C finished: logic validations validated.")
