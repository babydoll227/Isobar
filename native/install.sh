#!/bin/sh
# Run after: npx cap add ios / npx cap add android  (or just: npm run native)
set -e
PB=/usr/libexec/PlistBuddy
if [ -d ios/App/App ]; then
  cp native/ios/App/BarometerPlugin.swift native/ios/App/MainViewController.swift ios/App/App/
  P=ios/App/App/Info.plist
  if [ -x "$PB" ]; then
    $PB -c "Delete :NSLocationWhenInUseUsageDescription" "$P" 2>/dev/null || true
    $PB -c "Add :NSLocationWhenInUseUsageDescription string 'Isobar uses your location to show air pressure and altitude where you are.'" "$P"
    $PB -c "Delete :NSMotionUsageDescription" "$P" 2>/dev/null || true
    $PB -c "Add :NSMotionUsageDescription string 'Isobar reads your iPhone barometer to show live pressure and altitude changes.'" "$P"
    $PB -c "Delete :UIUserInterfaceStyle" "$P" 2>/dev/null || true
    echo "iOS: location and motion permission text added to Info.plist."
  else
    echo "iOS: add NSLocationWhenInUseUsageDescription and NSMotionUsageDescription to ios/App/App/Info.plist (see STORE_GUIDE.md)."
  fi
  echo "iOS: copied plugin. In Xcode add both Swift files to the App target, set Main.storyboard's view controller class to MainViewController, and add the widget (see STORE_GUIDE.md)."
fi
if [ -d android/app/src/main/java ]; then
  D=android/app/src/main/java/com/gwynnllc/isobar
  mkdir -p $D && cp native/android/*.java $D/
  M=android/app/src/main/AndroidManifest.xml
  for perm in ACCESS_COARSE_LOCATION ACCESS_FINE_LOCATION POST_NOTIFICATIONS SCHEDULE_EXACT_ALARM; do
    grep -q "android.permission.$perm" "$M" || sed -i.bak "s#</manifest>#    <uses-permission android:name=\"android.permission.$perm\" />\n</manifest>#" "$M"
  done
  grep -q 'android.hardware.location.gps' "$M" || sed -i.bak 's#</manifest>#    <uses-feature android:name="android.hardware.location.gps" android:required="false" />\n    <uses-feature android:name="android.hardware.sensor.barometer" android:required="false" />\n</manifest>#' "$M"
  rm -f "$M.bak"
  echo "Android: plugin, MainActivity and location/notification permissions added."
fi
