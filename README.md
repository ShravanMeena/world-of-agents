This is a new [**React Native**](https://reactnative.dev) project, bootstrapped using [`@react-native-community/cli`](https://github.com/react-native-community/cli).

# Getting Started

> **Note**: Make sure you have completed the [Set Up Your Environment](https://reactnative.dev/docs/set-up-your-environment) guide before proceeding.

## Step 1: Start Metro

First, you will need to run **Metro**, the JavaScript build tool for React Native.

To start the Metro dev server, run the following command from the root of your React Native project:

```sh
# Using npm
npm start

# OR using Yarn
yarn start
```

## Step 2: Build and run your app

With Metro running, open a new terminal window/pane from the root of your React Native project, and use one of the following commands to build and run your Android or iOS app:

### Android

```sh
# Using npm
npm run android

# OR using Yarn
yarn android
```

### iOS

For iOS, remember to install CocoaPods dependencies (this only needs to be run on first clone or after updating native deps).

The first time you create a new project, run the Ruby bundler to install CocoaPods itself:

```sh
bundle install
```

Then, and every time you update your native dependencies, run:

```sh
bundle exec pod install
```

For more information, please visit [CocoaPods Getting Started guide](https://guides.cocoapods.org/using/getting-started.html).

```sh
# Using npm
npm run ios

# OR using Yarn
yarn ios
```

If everything is set up correctly, you should see your new app running in the Android Emulator, iOS Simulator, or your connected device.

This is one way to run your app — you can also build it directly from Android Studio or Xcode.

## Step 3: Modify your app

Now that you have successfully run the app, let's make changes!

Open `App.tsx` in your text editor of choice and make some changes. When you save, your app will automatically update and reflect these changes — this is powered by [Fast Refresh](https://reactnative.dev/docs/fast-refresh).

When you want to forcefully reload, for example to reset the state of your app, you can perform a full reload:

- **Android**: Press the <kbd>R</kbd> key twice or select **"Reload"** from the **Dev Menu**, accessed via <kbd>Ctrl</kbd> + <kbd>M</kbd> (Windows/Linux) or <kbd>Cmd ⌘</kbd> + <kbd>M</kbd> (macOS).
- **iOS**: Press <kbd>R</kbd> in iOS Simulator.

## Congratulations! :tada:

You've successfully run and modified your React Native App. :partying_face:

### Now what?

- If you want to add this new React Native code to an existing application, check out the [Integration guide](https://reactnative.dev/docs/integration-with-existing-apps).
- If you're curious to learn more about React Native, check out the [docs](https://reactnative.dev/docs/getting-started).

# Troubleshooting

If you're having issues getting the above steps to work, see the [Troubleshooting](https://reactnative.dev/docs/troubleshooting) page.

# Learn More

To learn more about React Native, take a look at the following resources:

- [React Native Website](https://reactnative.dev) - learn more about React Native.
- [Getting Started](https://reactnative.dev/docs/environment-setup) - an **overview** of React Native and how setup your environment.
- [Learn the Basics](https://reactnative.dev/docs/getting-started) - a **guided tour** of the React Native **basics**.
- [Blog](https://reactnative.dev/blog) - read the latest official React Native **Blog** posts.
- [`@facebook/react-native`](https://github.com/facebook/react-native) - the Open Source; GitHub **repository** for React Native.

## Android Push Notifications + Deep Links

This app is set up for Firebase Cloud Messaging (FCM) with foreground, background, and quit-state handling on Android, and for deep links via a custom scheme (`geetadevpunya://`).

### Prerequisites

- Create a Firebase project and add an Android app with package `com.geetadevpunya`.
- Download the `google-services.json` from Firebase Console and place it at `android/app/google-services.json`.
- Use Node 20+ and Java 17+ (typical for RN 0.82).

### Install dependencies

```
npm install
```

This project uses:
- `@react-native-firebase/app`
- `@react-native-firebase/messaging`

### Android Gradle setup (already applied)

- Google Services plugin enabled in `android/build.gradle` and `android/app/build.gradle`.
- Default notification channel metadata set in `AndroidManifest.xml`.
- Runtime notifications permission (`POST_NOTIFICATIONS`) declared.

### Runtime behavior

- Foreground: Messages are not manually displayed (Notifee removed). Consider using system notifications or another local notifications lib if needed.
- Background/Quit: Notification payload messages are displayed by Android; data-only messages are handled by a background handler in `index.js`.
- Deep Links: Launching `geetadevpunya://anything` opens the app. The latest URL is shown on the main screen.

### Testing

1. Run Android app: `npm run android`
2. Get FCM token: visible on the main screen. Use it to send a test message from Firebase Console or your server.
3. Foreground test: Send a message with either notification or data payload and verify a heads-up notification appears.
4. Background/Quit test: Put app in background/kill it and send messages. Notification payload should appear automatically; data-only should be shown by our handler.
5. Deep links: On Android device/emulator, run:
   - `adb shell am start -W -a android.intent.action.VIEW -d "geetadevpunya://demo/path?x=1" com.geetadevpunya`
   The URL will appear in the app under “Deep Link”.

### Notes

- For Android 13+, the app prompts for notification permission at first launch.
- You can change the custom deep link scheme in `android/app/src/main/AndroidManifest.xml` and update any handling logic in `src/deeplinking.ts` as needed.

## Navigation (Stack + Drawer)

This project includes React Navigation with authentication and protected routes:

- Entry: `src/navigation/RootNavigator.tsx`
- Screens: `src/screens/*`
- Deep linking prefixes: `geetadevpunya://`

Dependencies added (install if not already):

```
npm i @react-navigation/native @react-navigation/native-stack @react-navigation/drawer react-native-gesture-handler react-native-reanimated react-native-screens
```

Additional setup:
- Babel: `babel.config.js` includes `react-native-reanimated/plugin` (must be last).
- Entry point: `index.js` imports `react-native-gesture-handler` first.

Testing navigation deep links:
- Login: `geetadevpunya://login`
- Onboarding: `geetadevpunya://onboarding`
- Details: `geetadevpunya://details/42`
- Settings: `geetadevpunya://settings`

## App Screens (Hindi Geeta chat)

- SplashScreen: `src/screens/SplashScreen.tsx`
- Login with phone: `src/screens/LoginPhoneScreen.tsx` (mock OTP flow; wire to your backend/Firebase as needed)
- Onboarding (protected): `src/screens/OnboardingScreen.tsx` asks gender, DOB, TOB, city, category, marital status, more info.
- Chat (protected): `src/screens/ChatScreen.tsx` simple chat UI in Hindi with message bubbles and input.

State & persistence:
- `src/state/AuthContext.tsx` manages auth, onboarding completion, splash timing, and persists with AsyncStorage.

## Theming

- Single source of truth: `src/theme/index.tsx`
- Change global colors, typography, spacing, and radii by editing `lightTheme`/`darkTheme` objects.
- Access in components via:
  - `const { theme, mode, toggleMode } = useTheme()`
  - `useThemedStyles(t => StyleSheet.create({ container: { backgroundColor: t.colors.background } }))`
- Navigation uses the same theme (applied to `NavigationContainer`).

Key tokens you can tweak:
- Colors: `theme.colors.primary/background/surface/card/text/muted/border/...`
- Typography sizes: `theme.typography.sizes` (xs, s, m, l, xl, h1, h2, h3)
- Spacing: `theme.spacing` (xs, s, m, l, xl)
- Corner radii: `theme.radii` (s, m, l)

## API + Redux

- Store: `src/store/index.ts`, `src/store/authSlice.ts`
- Global API client: `src/api/client.ts`
  - Base URL: `https://api.devpunya.com`
  - Automatically adds `Authorization: Bearer <token>` header if available.
  - Handles `401` by clearing credentials globally.
- Login/Sign-up:
  - Endpoint: `POST /noauth-api/v1/login/user/create`
  - Triggered from `LoginPhoneScreen` via `AuthContext.loginWithPhone` which dispatches the `createUser` thunk.
  - On success, token and user are stored in Redux and `AsyncStorage`.
