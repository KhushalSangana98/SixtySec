#!/usr/bin/env bash
# Builds SixtySec.apk on Ubuntu or Debian. One-time setup:
#   sudo apt install aapt apksigner zipalign dalvik-exchange libandroid-23-java default-jdk-headless
set -euo pipefail
cd "$(dirname "$0")"
SDK=/usr/lib/android-sdk/platforms/android-23/android.jar
rm -rf build && mkdir -p build/{gen,classes,assets/www}
cp ../app/{index.html,core.js,news.json,icon.svg} fonts/archivo.woff2 build/assets/www/
# The app carries its own font, so it looks right offline.
python3 - <<'P'
import re
p='build/assets/www/index.html';s=open(p).read()
s,n=re.subn(r'<link rel="stylesheet" href="https://fonts[^>]*>',"<style>@font-face{font-family:Archivo;src:url(archivo.woff2) format('woff2');font-weight:100 900;font-stretch:62% 125%}</style>",s)
s,m=re.subn(r'<link rel="manifest"[^>]*>\n?','',s);assert n==1 and m==1
open(p,'w').write(s)
P
aapt package -f -m -J build/gen -M AndroidManifest.xml -S res -A build/assets -I "$SDK" -F build/app.unsigned.apk
javac -nowarn -Xlint:-options -source 8 -target 8 -bootclasspath "$SDK" -d build/classes $(find src build/gen -name '*.java')
dalvik-exchange --dex --min-sdk-version=26 --output=build/classes.dex build/classes
(cd build && aapt add app.unsigned.apk classes.dex >/dev/null)
zipalign -f 4 build/app.unsigned.apk build/app.aligned.apk
if [ ! -f signing/key.p12 ]; then
  mkdir -p signing && openssl rand -hex 16 > signing/password.txt
  keytool -genkeypair -keystore signing/key.p12 -storetype PKCS12 -alias sixtysec -keyalg RSA -keysize 3072 -validity 10000 -dname "CN=SixtySec" -storepass:file signing/password.txt
fi
apksigner sign --ks signing/key.p12 --ks-pass file:signing/password.txt --out SixtySec.apk build/app.aligned.apk
rm -f SixtySec.apk.idsig; echo "Built android/SixtySec.apk"
