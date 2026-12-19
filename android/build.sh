#!/bin/sh
# Baut die APK mit den Debian/Ubuntu-Paketen android-sdk-build-tools, android-sdk-platform-23, dalvik-exchange, apksigner.
set -e
cd "$(dirname "$0")"
SDK=${SDK:-/usr/lib/android-sdk/platforms/android-23/android.jar}
rm -rf build && mkdir -p build/classes
cp ../web/index.html assets/index.html 2>/dev/null || true
aapt package -f -0 arsc --min-sdk-version 24 --target-sdk-version 36 -M AndroidManifest.xml -S res -A assets -I "$SDK" -F build/unsigned.apk
javac -source 8 -target 8 -bootclasspath "$SDK" -classpath "$SDK" -d build/classes $(find src -name '*.java') 2>/dev/null
dalvik-exchange --dex --output=build/classes.dex build/classes
(cd build && aapt add unsigned.apk classes.dex >/dev/null)
zipalign -f 4 build/unsigned.apk build/aligned.apk
[ -f release.keystore ] || keytool -genkeypair -keystore release.keystore -alias bg -keyalg RSA -keysize 2048 -validity 10000 -storepass backgammon -keypass backgammon -dname "CN=Backgammon" >/dev/null 2>&1
apksigner sign --ks release.keystore --ks-pass pass:backgammon --key-pass pass:backgammon --out build/Backgammon.apk build/aligned.apk
apksigner verify build/Backgammon.apk && echo "OK: build/Backgammon.apk"
