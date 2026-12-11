# The One Training: Android release (Google Play)

The Android app is a Capacitor shell that loads the live site, like the iOS app.
Web changes go live on merge and need no new build. A new build is only needed
for native changes: plugins, `capacitor.config.ts`, anything in `the-one/android/`.

- Package: `com.theone.training`, version `1.0` (keep it equal to the iOS MARKETING_VERSION)
- Builds: Codemagic workflow `android-play` (manual start only). It builds a signed
  `.aab` and uploads it to the **internal testing** track as a **draft**.
- Firebase Android app: `1:531868004786:android:bc4c37924dcd2c65b834ab`
  (its `google-services.json` is committed in `app/`).

## One-time setup (owner)

1. **Create the app in Play Console**: Create app, name "The One Training", App,
   Free (or Paid), then accept the declarations. The package name is fixed by the
   first bundle you upload: `com.theone.training`.

2. **Upload key in Codemagic**: Team settings, Code signing identities, Android
   keystores. Either upload an existing keystore or let Codemagic generate one.
   The reference name must be exactly `theone_upload_key`. Keep a private backup
   of the keystore and its passwords. Never commit it (the `.gitignore` blocks it).

3. **Play App Signing**: this is on by default for new apps. Google holds the app
   signing key, and the Codemagic keystore is only the *upload* key. If the upload
   key is ever lost, Google can reset it.

4. **Add both SHA fingerprints to Firebase.** Google sign-in fails on Android
   without them.
   - Upload key: SHA-1 and SHA-256 are shown in Codemagic's keystore details, or run
     `keytool -list -v -keystore <file>.jks`.
   - App signing key: Play Console, Test and release, App integrity, App signing.
   - Add all four in Firebase console, Project settings, the Android app, Add fingerprint.
     Or run `npx firebase-tools apps:android:sha:create 1:531868004786:android:bc4c37924dcd2c65b834ab <SHA> --project theonefirebase1-42441499-db7a8`
     once per fingerprint.
   - Then refresh the committed config:
     `npx firebase-tools apps:sdkconfig ANDROID 1:531868004786:android:bc4c37924dcd2c65b834ab --project theonefirebase1-42441499-db7a8 --out the-one/android/app/google-services.json`
     and commit it.

5. **Service account for Codemagic publishing**:
   - In Google Cloud (any project, for example the Firebase one), create a service
     account, enable the *Google Play Android Developer API*, and create a JSON key.
   - In Play Console, go to Users and permissions, Invite new users, and enter the
     service account email. Give it access to this app with release permissions
     (release to testing tracks, manage testing tracks).
   - In Codemagic, go to Team settings, Global variables, and create group
     `google_play` with the **secure** variable `GCLOUD_SERVICE_ACCOUNT_CREDENTIALS`.
     Its value is the whole JSON key.

6. **First upload by hand**: Google's API refuses uploads for an app that has never
   had a bundle. Run `android-play` once (if publishing fails, the build is still
   OK). Download the `.aab` from the build's artifacts, then upload it in Play
   Console under Testing, Internal testing, Create new release. Later builds upload
   themselves as drafts. Open the internal testing release and press roll out.

7. **Closed testing before production (personal developer accounts)**: new
   personal accounts must run a closed test with at least **12 testers opted in
   for 14 days in a row** before Google allows a production release. Organization
   accounts are exempt. Start this early.

8. **Store listing and Policy, App content** (Play Console):
   - **Privacy policy URL**: the site's privacy page.
   - **App access**: reviewers need a working sign-in, so give a demo account.
   - **Ads**: declare "No ads" if that is true.
   - **Content rating**: fill in the IARC questionnaire.
   - **Target audience**: adults (18+, or 13+ if intended). Not designed for children.
   - **Data safety**: declare what the app collects and why. Account info (name,
     email), photos (food and profile photos, chat uploads), health and fitness
     data (workouts, body metrics, meals), messages (chat), and purchase history
     if subscriptions are sold. Data is encrypted in transit, and users can request
     deletion.
   - **Account deletion URL** (required when the app has accounts):
     https://theonefirebase1-42441499-db7a8.web.app/#/delete-account
   - **Health apps declaration**: the app has fitness and nutrition features, so
     complete it.
   - **Graphics**: the 512×512 icon is `the-one/android/play-store/icon-512.png`.
     You also need a 1024×500 feature graphic and at least 2 phone screenshots.

9. **In-app products and subscriptions**: Play Console only lets you create them
   after a bundle containing the Billing library has been uploaded (step 6). Their
   product IDs must match the ones the app uses.

## Notes

- The SDK levels come from `variables.gradle`: compile and target 36, which Play
  requires; min 24 (Capacitor 8 default).
- Edge-to-edge: Capacitor 8's built-in SystemBars passes the real insets to the
  webview, so the site's `env(safe-area-inset-*)` padding works as on iOS. With
  older Android System WebViews (before 140) it pads the webview instead.
- `SoundPlugin` and `WorkoutActivityPlugin` in `app/src/main/java/com/theone/training`
  are Android versions of the iOS app's custom plugins. Sound plays the timer beeps.
  WorkoutActivity does nothing, because Live Activities exist only on iOS.
- The app is portrait only and always light mode. Back returns to the previous page
  of the site, and leaves the app only from the first page.
