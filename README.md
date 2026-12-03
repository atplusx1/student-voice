# STUDENT VOICE — Firebase Spark setup

## Architecture
- GitHub Pages hosts the static website.
- Firebase Authentication (Email/Password) authenticates each participant.
- Realtime Database stores one response under `responses/{auth.uid}`.
- Realtime Database rules deny public access, allow only the configured admin UID to read responses, and allow each student UID to create its response once.
- No Cloud Functions, Cloudflare, or Blaze plan is used.

## Create participant accounts and access codes (run on your own computer)
1. Install Node.js LTS.
2. In Firebase Console, open Project settings → Service accounts → Generate new private key. Download the JSON file.
3. Put that file in this project folder and rename it exactly `service-account.json`. Never upload or share it.
4. Open a terminal in this folder and run:
   ```sh
   npm install
   npm run create-codes -- 500
   ```
5. The script creates 500 Email/Password Auth users and writes their 20-character access codes to `student-codes.csv`. Distribute one code to each verified student and keep the CSV private.
6. The student enters the code at the Student Portal. The code is used as the account's email-derived login and password. A successful submission is permanently limited to one response per Firebase Auth UID by database rules.

## Publish database rules
1. Open Firebase Console → Realtime Database → Rules.
2. Replace the editor contents with the complete contents of `database.rules.json`.
3. Review the admin UID in the rules. It must match the intended administrator account.
4. Click Publish only after verifying the UID and taking a copy of the existing rules.

## Important limits
- This prevents a single provisioned account from submitting more than once. It cannot prove that one human has not obtained multiple codes.
- The response record is keyed by Firebase Auth UID, so it is pseudonymous, not fully anonymous to an administrator who can correlate accounts.
- Anyone with a valid code can use it; distribute codes privately and do not post the CSV publicly.
- Never commit `service-account.json` or `student-codes.csv`. Both are ignored by `.gitignore`.
- Do not enable public database reads or writes.
