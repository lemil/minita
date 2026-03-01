
# Building the Android App

This project has been configured with [Capacitor](https://capacitorjs.com/) to run as a native Android application.

## Prerequisites

1.  **Android Studio**: You must have Android Studio installed on your local machine.
2.  **Node.js**: Ensure you have Node.js installed.

## Steps to Build APK

1.  **Sync the Project**:
    Ensure the `android` folder is up to date with your latest web build.
    ```bash
    npm run build
    npx cap sync
    ```

2.  **Open in Android Studio**:
    ```bash
    npx cap open android
    ```
    This will launch Android Studio with the project loaded.

3.  **Build the APK**:
    -   In Android Studio, go to **Build > Build Bundle(s) / APK(s) > Build APK(s)**.
    -   Once the build is complete, you can locate the APK file (usually in `android/app/build/outputs/apk/debug/app-debug.apk`).

4.  **Run on Device/Emulator**:
    -   Connect your Android device or start an emulator.
    -   Click the **Run** button (green play icon) in Android Studio.

## Permissions

The `AndroidManifest.xml` has been configured with the following permissions:
-   `INTERNET`: Required for API calls.
-   `RECORD_AUDIO`: Required for the Live Audio conversation feature.
-   `MODIFY_AUDIO_SETTINGS`: Required for audio playback management.

## Troubleshooting

-   **Microphone Issues**: If the microphone doesn't work, ensure you have granted the permission in the app settings on your device.
-   **API Key**: The Gemini API key is embedded in the build. If you regenerate your key, you must rebuild the web assets (`npm run build`) and sync (`npx cap sync`) again.
