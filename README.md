# STUDENT VOICE | صوت الطالب

Bilingual Arabic/English field-study website for the 2026–2027 academic year.

**Official research theme:** «الاتحادات الطلابية وطالب عالمي متجذر»  
**School:** مدرسة المهندس صدقي سليمان الثانوية بنين  
**Brand credit:** Powered by ATPLUSX1

## Frontend features
- Arabic/English language switch on all pages; selection is remembered in the browser.
- Responsive landing page, student access page, and 20-question bilingual survey.
- Admin sign-in screen and dashboard sections: overview, response log, access-code management, reports, and study settings.
- GitHub Actions workflow for GitHub Pages deployment.

## Important backend status
The frontend dashboard is built, but real code verification, response storage, live statistics, response exports, and code generation are **not active yet**. The API base URL in `js/config.js` is intentionally blank. The dashboard shows placeholders instead of fabricated results.

Before collecting real responses, implement and deploy a trusted server API that:
- Verifies one-time access codes server-side, stores only hashes, and consumes each code atomically.
- Saves anonymous survey answers separately from access-code/eligibility records.
- Verifies Firebase ID tokens and an explicit admin allowlist/custom claim for every admin endpoint.
- Provides `GET /admin/dashboard`, `POST /admin/codes`, `POST /student/verify`, and `POST /student/submit`.
- Applies rate limiting/App Check and validates every request.
- Keeps Firebase Admin SDK credentials and service-account keys off the client and out of GitHub.

## Firebase web configuration
The Firebase Web app config is in `js/config.js`. These browser configuration values are not a substitute for database rules or server authorization. Never commit service-account JSON, Admin SDK private keys, or passwords.

## GitHub Pages
In repository Settings → Pages → Build and deployment, select **GitHub Actions**. The workflow deploys the repository root on pushes to `main`.

## Research integrity and privacy
Obtain school approval and any required parent/guardian consent. Do not collect names or phone numbers in survey answers. Do not report invented sample sizes or results. A code distributed by a school coordinator is an eligibility check, not cryptographic proof of who physically submitted the form.
