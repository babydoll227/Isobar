#!/bin/sh
# Run after: npx cap add ios / npx cap add android
set -e
if [ -d ios/App/App ]; then
  cp native/ios/App/BarometerPlugin.swift native/ios/App/MainViewController.swift ios/App/App/
  echo "iOS: copied plugin. Now in Xcode add both files to the App target, set Main.storyboard's view controller class to MainViewController, and add the widget (see STORE_GUIDE.md)."
fi
if [ -d android/app/src/main/java ]; then
  D=android/app/src/main/java/com/gwynnllc/isobar
  mkdir -p $D && cp native/android/*.java $D/
  echo "Android: plugin and MainActivity copied."
fi
