📂 Project Structure
frugal-registration/
│
├── web/
│   ├── registration.html        # UI of the registration form
│   ├── styles.css               # Black background + yellow theme styling
│   └── script.js                # Client-side validations & logic
│
├── automation/
│   └── test_registration.py     # Selenium automation script (Flows A, B, C)
│
├── screenshots/
│   ├── error-state.png          # Captured during Flow A
│   ├── success-state.png        # Captured during Flow B
│   └── logic-state.png          # Captured during Flow C
│
├── selenium_log.txt             # Selenium logs (for submission)
├── requirements.txt             # Python dependencies
└── README.md

🤖 Selenium Automation (Python)

Complete automation has been implemented using Pytest, Selenium WebDriver, and webdriver-manager.

The script covers all three required flows:

🔴 Flow A — Negative Scenario (Missing Last Name)

Steps performed:

Load the webpage

Fill all required fields except Last Name

Click Submit

Validate:

Inline error for Last Name

Field highlighted

Capture error-state.png

🟢 Flow B — Positive Scenario (Successful Submission)

Fill all fields correctly

Matching password & confirm password

Accept terms

Submit

Validate:

Success message displayed

Form resets

Capture success-state.png

🟡 Flow C — Logic Validations

Change Country → verify State updates

Change State → verify City updates

Check password strength meter

Enter wrong Confirm Password → error appears

Validate submit button behavior

Capture logic-state.png

📸 Screenshots Provided (Required Proof)
Selenium Captured:

error-state.png

success-state.png

logic-state.png

Manually Captured:

Registration form (full page)

Error validation (manual)

Success message (manual)

Project structure

VS Code code view

Terminal showing 3 passed