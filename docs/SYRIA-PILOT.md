# Maleem Syria – internal pilot 0.1.0

Upstream: https://github.com/newmatrix/Maleem
Baseline: e55ca8cdb3f650ea77096b12b38c22adb03f33bc
Retain attribution; document reuse permission before public distribution. Temporary name, original internal branding and Kotlin namespace retained.

Fresh installs: SYP means new Syrian pounds, Arabic UI, independent application ID (debug suffix .debug). The calculator converts old whole pounds to new pounds at 100:1; no automatic migration or exchange-rate conversion. Never import upstream backups yet. Use fictional data only.

Internet and APK install permissions removed by manifest merge; verify the merged APK manifest. Firebase initialization blocked, CSP restricted and upstream update/rates endpoints disabled. Other upstream cloud/feedback configurations remain in source; avoid shared spaces, cloud backup, feedback, voice, notification capture and external links. Do not use real financial data. Debug signing uses the local SDK debug key, not upstream repository key. No production signing or update service yet.

Build locally with JDK 17 and Android SDK 36: node tools/build-www.cjs --check; node tests/syria-pilot.cjs; gradlew.bat assembleDebug (Windows) or ./gradlew assembleDebug. Inherited Actions must remain disabled until replaced and reviewed. Do not publish a release or merge automatically.
