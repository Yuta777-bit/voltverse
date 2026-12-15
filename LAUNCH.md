# VOLTVERSE — THE VIRTUAL ENGINEERING LAB

CREATED BY ANUJ KUMAR SHARMA

## Free launch runbook

Use only a personal, noncommercial [Vercel Hobby](https://vercel.com/docs/plans/hobby) project and [Firebase Spark](https://firebase.google.com/docs/projects/billing/firebase-pricing-plans). Do not attach a payment method, start a paid trial, link a billing account or upgrade. Stop if asked to do so. Use a free vercel.app address. No App Hosting, Cloud Functions, Storage, SMS login, custom domain or Play Store setup is needed.

### 1. Publish the prepared source to GitHub

Sign in at https://github.com/new. Create an empty personal repository named voltverse with no starter files. A private repository keeps the source private while allowing a public website. Use only the voltverse directory. The neighboring Python project and CSV are unrelated.

In PowerShell inside voltverse, run the following after reviewing the staged list. Replace YOUR-USERNAME with your GitHub name. If you already have a first commit, skip the commit command.

```powershell
git status --short
git diff --cached --name-only
git commit -m "Prepare VoltVerse web and PWA launch"
git remote add origin https://github.com/YOUR-USERNAME/voltverse.git
git push -u origin main
```

Complete Git Credential Manager's sign-in in the browser. If you want to keep your email private, choose a GitHub-provided no-reply commit address before committing. Never put tokens in the remote URL. The ZIP alternative contains just the reviewed source. Extract it and include hidden files when importing it into a repository. Do not upload the ZIP itself as the repository.

### 2. Deploy the guest version

Open https://vercel.com/new and sign in using GitHub. Choose Hobby and grant the [GitHub integration](https://vercel.com/docs/git/vercel-for-github) access to only this repository. Import it. Keep the root at ./ when package.json is at repository root. Select Vite, Node 24, npm ci, npm run build and dist. Deploy with the Firebase fields empty. Open the production URL in a signed-out browser. Use the production domain, not an ephemeral preview URL.

The build uses VERCEL_PROJECT_PRODUCTION_URL, then VERCEL_URL, for metadata. Set SITE_URL to the exact production HTTPS origin in Project Settings → Environment Variables and redeploy if necessary. Local previews default to http://localhost:4173. Verify /sitemap.xml and the canonical URL.

### 3. Enable optional Google login on Spark

1. In https://console.firebase.google.com open VoltVerse (voltverse-38e99) and confirm Spark. Use the registered web app.
2. Under Authentication → Sign-in method, enable [Google](https://firebase.google.com/docs/auth/web/google-signin), select a project support email and save. Add the production hostname without https:// or a path under Authentication → Settings → Authorized domains. Only add localhost if testing locally. For a consent screen in testing, authorize the intended test users. Review the public app name and support contact before opening access.
   - In Google Cloud Console, open the web OAuth client used by Firebase Google sign-in in project voltverse-38e99. Add `https://YOUR-PROJECT.vercel.app/__/auth/handler` under Authorized redirect URIs. Replace the hostname with the exact stable deployment domain. Keep the Firebase handler too. Repeat for any additional login hostname. Avoid ephemeral preview domains.
   - Keep VITE_FIREBASE_AUTH_DOMAIN set to voltverse-38e99.firebaseapp.com. On Vercel the app uses its HTTPS host for Auth and vercel.json proxies /__/auth/* to Firebase. The service worker excludes these routes. Verify the iframe loads on the app origin without a redirect to firebaseapp.com. See [Firebase redirect guidance](https://firebase.google.com/docs/auth/web/redirect-best-practices#proxy-requests).
   - With a configured build running on localhost:4173, run `node auth-check.mjs` for the simulated browser flows. After deployment, test a real sign-in, refresh, sign-out and popup-blocked fallback on desktop, Android Chrome and iOS Safari. Repeat from installed apps. Use the same browser context throughout each redirect.
3. Create a Cloud Firestore Standard database named (default) in production mode. Choose your data region carefully. Paste the contents of firestore.rules into the Rules editor and publish to this new database. Do not use test mode. Do not replace rules in an unrelated database.
4. Run `npm run test:rules` with Java 21 or newer on PATH. This loads `firestore.rules` into an isolated demo Firestore emulator. Use the [rules simulator](https://firebase.google.com/docs/firestore/security/test-rules-emulator) or an isolated test project before relying on sync. Confirm an unauthenticated read fails, another UID cannot read or modify a different progress document, a signed-in Google owner can create progress/OWN_UID with {"done":[1,2],"xp":200,"level":"Beginner","achievements":[true,false,false,false,false,false],"saved":"[]"}, and writes containing 26, duplicate IDs, removed IDs or extra fields fail. Listing the collection must fail. Only get on the owner's exact document is permitted. These are self-reported practice records, not verified examination grades.
5. In Vercel project settings add the seven VITE_FIREBASE_ variables from .env.local to Production using the names in .env.example. Analytics is inactive. Keep authDomain from Firebase. Redeploy. These web identifiers are delivered to browsers. Authorization depends on the deployed rules. Never use an OAuth client secret, service account file, GitHub token or admin key here. For local testing use ignored .env.local and restart Vite.
6. Open Settings → Sign in with Google. Allow the popup and select an account. Verify that the first online login creates progress/UID even before completing a mission. Complete one mission. Check that Settings reports Progress synced and that done, xp, level, achievements and saved appear under progress/UID. Sign in on a second browser, verify XP, badges and a saved circuit, and complete another task offline. Reconnect and verify both clients converge. Sign out and verify the original guest profile returns. Guest work stays separate. Test /account-deletion with a disposable test profile, closing other sessions first. Confirm both the Firebase user and progress document disappear. [Firebase requires recent authentication for user deletion](https://firebase.google.com/docs/auth/web/manage-users). If interrupted, verify both records in the console and retry. Separate Auth and Firestore operations are not atomic.
7. Review privacy and terms for the actual audience, operator, contact arrangements and applicable jurisdiction before collecting student information. The included text describes the app’s data behavior and does not establish legal compliance.

### 4. Verify the exact public release

From the project directory use a computer with Edge, Node 24 and dependencies installed. Replace the URL below with the production URL. No account credentials are required for these guest tests.

```powershell
$env:VOLTVERSE_URL = "https://YOUR-PROJECT.vercel.app/"
npm run launch-check
npm run smoke
```

The launch check uses an isolated non-incognito Edge profile. It validates the public manifest and icon dimensions, installability diagnostics, mobile policy routes, canonical origin, sitemap and offline startup. The smoke test uses an isolated browser for PDF creation, XP, save/reopen, mobile layout and all 25 topics. Neither command installs the application into your operating system.

### 5. Check installation on actual devices

- Android Chrome or desktop Edge/Chrome — open the production URL in a normal session. Use Install VoltVerse App in Quick access or Settings, then confirm Install. If the browser withholds the prompt use its installation menu.
- iPhone or iPad — open the production URL in Safari, tap Share → Add to Home Screen, enable Open as Web App if offered and confirm Add.
- Launch from the new home screen or desktop icon. Confirm a standalone window, legible app icon and normal lab behavior. Let the first load finish online. Close the app, disconnect networking, reopen from the icon and run Ohm’s Law. Save, restart and reopen the circuit. Reconnect before attempting Google login, sync or deletion.

Record the URL, commit, device, browser and results. A local preview or a successful build alone does not prove a production installation.
