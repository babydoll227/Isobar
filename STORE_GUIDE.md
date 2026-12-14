# Isobar 1.1: publishing to Apple, Google Play and Microsoft

Bundle / package id is set to `com.gwynnllc.isobar` everywhere. Contact: gwynnllc@proton.me.
Your app is live at https://isobar-rho.vercel.app (hosted free on Vercel, code at github.com/babydoll227/Isobar).

## What's new in 1.1
- Pressure map (highs and lows around you, now to +48 hours), 30-day and 90-day history.
- Native iPhone barometer (CoreMotion CMAltimeter) for live pressure and accurate climb and descent tracking.
- Home screen widget for iPhone (current pressure and 3-hour trend).
- Alerts scheduled natively on the phone, so they arrive with the app closed.
- Native location permission prompts.
- Android pressure-sensor plugin with the same features.
- Store screenshots and graphics in `store-assets/` at the exact sizes each store asks for.

## 0. Host the site (needed for all three)
1. Go to vercel.com, sign up free, drag this whole folder in. It deploys in about a minute.
2. Note your URL (for example isobar-gwynn.vercel.app). This is isobar-rho.vercel.app.
3. Check https://isobar-rho.vercel.app/privacy.html loads. Every store asks for this link.
4. Support URL (Apple and Google ask for it): https://isobar-rho.vercel.app/support.html. Contact email: gwynnllc@proton.me.
4. `.well-known/assetlinks.json` is already in place for Android.

## 1. Microsoft Store (easiest, free)
1. Create a free individual developer account at partner.microsoft.com/dashboard.
2. Reserve the name "Isobar: Pressure & Altitude" (or a variant if taken).
3. Go to pwabuilder.com, enter isobar-rho.vercel.app, Package for stores > Windows. Paste the Package ID and Publisher values Partner Center shows you.
4. Upload the .msixbundle in Partner Center. Screenshots: `store-assets/microsoft/` (1366x768). Logo: `icons/windows-300.png`. Privacy URL. Age rating questionnaire. Submit.

## 2. Google Play ($25 one time)
New personal accounts must run a closed test with at least 12 testers for 14 days before going public.
1. Create the account at play.google.com/console (identity check takes a day or two).
2. On a computer with Android Studio: `npm install && npx cap add android && npm run native && npm run sync && npx cap open android`
3. In `android/app/src/main/AndroidManifest.xml` add:
   `<uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />`
   `<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />`
   `<uses-permission android:name="android.permission.POST_NOTIFICATIONS" />`
   `<uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM" />`
4. Build > Generate Signed Bundle (.aab). Back up the keystore and its password; you can never replace it.
5. Play Console: create the app, upload the .aab to Closed testing, add your 12 testers by email.
6. Store listing: icon `icons/icon-512.png`, feature graphic `store-assets/google-play/feature-graphic-1024x500.png`, phone screenshots `store-assets/google-play/` (1080x1920).
7. Data safety: Location (approximate and precise) collected, not shared, used for app functionality, processed on the fly, not stored. No account. No ads.
8. After 14 days of testing, apply for production.
(Quicker alternative with no Android Studio: pwabuilder.com > Android, package id com.gwynnllc.isobar. You lose the native barometer, and you must paste the SHA-256 from Play Console > App signing into `.well-known/assetlinks.json` and redeploy.)

## 3. Apple App Store ($99 a year, needs a Mac with Xcode)
1. Enroll at developer.apple.com/programs (individual, or as Gwynn LLC with a D-U-N-S number).
2. `npm install && npx cap add ios && npm run native && npm run sync && npx cap open ios`
3. Xcode, App target:
   - Signing & Capabilities: your Team, bundle id com.gwynnllc.isobar. Add capability App Groups: `group.com.gwynnllc.isobar`.
   - Drag `ios/App/App/BarometerPlugin.swift` and `MainViewController.swift` into the App group (target: App).
   - Open Main.storyboard, select Bridge View Controller, set Custom Class to `MainViewController`, module App.
   - Info.plist add:
     - NSLocationWhenInUseUsageDescription: "Isobar uses your location to show pressure and altitude where you are."
     - NSMotionUsageDescription: "Isobar reads your iPhone's barometer to measure pressure and altitude changes."
   - AppIcon: drag in `icons/store-1024.png`.
4. Widget: File > New > Target > Widget Extension, name IsobarWidget, untick "Include Live Activity" and "Include Configuration App Intent". Replace its Swift file's contents with `native/ios/IsobarWidget/IsobarWidget.swift`. Give the widget target the same App Group.
5. Run on your iPhone once to check the barometer, alerts and widget work.
6. Product > Archive > Distribute App > App Store Connect.
7. App Store Connect: screenshots from `store-assets/apple-6.9in/` (1290x2796), privacy URL, App Privacy: Location, not linked to you, not used for tracking. Category Weather. Age 4+.
8. Review notes: "No login needed. Allow location to see local pressure. The Altitude tab uses the iPhone barometer; tap Start and walk up stairs to see it. Add the Pressure widget from the home screen."

## Listing copy
Name: Isobar: Pressure & Altitude
Subtitle: Barometer, alerts and forecast
Short description: Live barometric pressure, a 10-day forecast, a pressure map and alerts before the pressure changes.
Full description:
Isobar shows the air pressure where you are and where it's heading.
• Live pressure with a 3-hour trend, from your phone's barometer when it has one
• 10-day pressure forecast, plus 30 and 90 days of history
• Alerts hours before a big rise or drop, with quiet hours
• Pressure map of the highs and lows around you
• Altimeter that tracks every climb and descent
• Journal to log how you feel and spot your own pattern
• Home screen widget (iPhone)
No account, no ads, no tracking. Your notes stay on your device.
Keywords: barometer, pressure, altimeter, altitude, weather, forecast, fishing, hiking, isobar
Category: Weather. Age rating: 4+ / Everyone.

## Keep it approvable
- Don't claim medical benefits (headache or migraine prediction) in the listing. Stores reject unproven health claims.
- Use only your own name, icon and screenshots, never another app's. Apple rejects copycats under guideline 4.1.
- Forecast data comes from Open-Meteo, free for non-commercial use. If you charge for the app or add ads, buy an Open-Meteo API plan first.
