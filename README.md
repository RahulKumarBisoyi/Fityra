# Fityra — Mobile Fitness & Weight Management Application

Fityra is an Android-first, modular mobile fitness application built with React Native and Expo Router. It helps users improve their physical health, track sustainable weight management, follow science-based nutritional guidelines, and execute guided workouts with interactive 2D anatomical muscle targeting.

---

## 1. Prerequisites

- **Node.js**: Version 18.0 or newer (tested with v24.13.1)
- **npm**: Version 9.0 or newer (tested with v11.8.0)
- **Expo Go App**: Installed on your physical Android device from Google Play Store (recommended workflow).
- *(Optional)* **Android Studio & SDK Platform Tools**: If you wish to run on a local Android Emulator or tether via ADB.

---

## 2. Installation & Setup

1. **Clone or Navigate to the Repository**:
   ```bash
   cd c:\Users\rahul\OneDrive\Desktop\Fitness\Fityra
   ```

2. **Install Dependencies**:
   ```bash
   npm install
   ```
   *(Note: A `.npmrc` file is included with `legacy-peer-deps=true` to seamlessly resolve React 19 / Expo SDK 58 peer dependencies).*

---

## 3. Development Commands

| Command | Purpose |
| :--- | :--- |
| `npm start` | Starts the Expo development server Metro bundler |
| `npm run android` | Starts the Expo dev server and attempts to open an Android emulator/device |
| `npm run lint` | Runs ESLint with Expo configuration across all routes and components |
| `npm test` | Runs the Node.js test suite across all architecture and domain modules |
| `npx expo export --platform android` | Compiles the Hermes Android production bundle for verification |
| `eas build --platform android --profile preview` | Builds standalone installable Android APK via EAS Build |

---

## 4. How to Run on an Android Phone (Expo Go)

1. Connect your Android phone to the same Wi-Fi network as your computer.
2. Launch the Expo bundler:
   ```bash
   npx expo start
   ```
3. A large QR code will display in your terminal.
4. Open the **Expo Go** app on your Android phone.
5. Tap **Scan QR Code** and point your camera at the terminal screen.
6. The Metro bundler will compile and stream the JavaScript bundle directly to your Android device.

> **Tip (Network Isolation)**: If your local Wi-Fi router isolates clients or firewall blocks LAN connections, launch with tunnel mode:
> ```bash
> npx expo start --tunnel
> ```

---

## 5. How to Run on an Android Emulator (When Available)

If you have Android Studio installed:
1. Open Android Studio → **Virtual Device Manager**.
2. Launch your Android Virtual Device (e.g. Pixel 8 API 34+).
3. Ensure `adb devices` lists your emulator:
   ```bash
   adb devices
   ```
4. Run:
   ```bash
   npm run android
   ```
   Expo CLI will automatically install Expo Go on the emulator and open Fityra.

---

## 6. Project Architecture & Folder Structure

```
Fityra/
├── .npmrc                        # NPM configuration for smooth peer dependency resolution
├── app/                          # Expo Router file-based screens and layout
│   ├── _layout.js                # Root stack navigator with SafeArea & AppState providers
│   ├── index.js                  # Entry router (redirects to Welcome or Tabs)
│   ├── welcome.js                # Welcome screen (Pillars, Get Started, Guest mode)
│   ├── onboarding.js             # 4-Step Onboarding Wizard
│   ├── exercise-detail.js        # Form cues, safety notes, 2D Anatomical Muscle Map
│   ├── workout-preview.js        # Guided Workout Player (Functioning timer & rest engine)
│   ├── food-log-modal.js         # Food entry modal with deterministic nutrient math
│   └── (tabs)/                   # Android bottom tab bar destinations
│       ├── _layout.js            # Bottom navigation bar styling and tab routing
│       ├── index.js              # Dashboard (Goal, weight benchmarks, workout preview)
│       ├── nutrition.js          # Daily calorie & protein targets, meal categories
│       ├── workouts.js           # Routine catalog, exercise list, workout history
│       ├── progress.js           # Transparent progress hub & honest empty states
│       └── profile.js            # Personal profile, preferences, measurements, privacy
├── src/
│   ├── components/
│   │   ├── ui/                   # Reusable UI component library
│   │   │   ├── Button.js         # Native Android ripple, multiple variants & sizes
│   │   │   ├── Card.js           # Elevated & standard surfaces with shadows
│   │   │   ├── Badge.js          # Status tags, chips, and difficulty indicators
│   │   │   ├── EmptyState.js     # Honest unrecorded placeholders
│   │   │   ├── ProgressBar.js    # Visual progress bar with customizable track
│   │   │   ├── SectionHeader.js  # Consistent section title with action triggers
│   │   │   ├── ScreenContainer.js# Safe area insets and status bar management
│   │   │   └── StatTile.js       # High-readability metric display tiles
│   │   └── muscleMap/
│   │       └── MuscleMapPreview.js # Layered 2D anatomical muscle map with coral highlight
│   ├── context/
│   │   └── AppStateContext.js    # Session-level profile and onboarding state provider
│   ├── modules/                  # Isolated domain engines (Zero paid AI dependencies)
│   │   ├── auth/                 # Auth contracts and data privacy architecture
│   │   ├── muscleMap/            # Canonical muscle groups & highlight color resolver
│   │   ├── nutrition/            # Mifflin-St Jeor math, protein targets, food database
│   │   ├── onboarding/           # Onboarding schema, steps, and validation logic
│   │   └── workouts/             # Workout recommendations, sample exercises, timer engine
│   └── theme/                    # Design System Tokens
│       ├── colors.js             # Athletic palette with #FF5353 coral muscle highlight
│       ├── typography.js         # Standardized Android typographic scale
│       ├── spacing.js            # 8pt baseline spacing grid
│       ├── borderRadius.js       # Curvature scale
│       ├── shadows.js            # Android elevation presets
│       └── index.js              # Unified theme export
├── test/                         # Automated unit tests (Node.js test runner)
│   ├── designTokens.test.js      # Palette and contrast tests
│   ├── muscleGroups.test.js      # 2D anatomical highlighting tests
│   ├── nutritionEngine.test.js   # BMR/TDEE math, safety floor, portion calculations
│   ├── onboardingSchema.test.js  # Step-by-step input validation tests
│   ├── timerEngine.test.js       # Guided countdown, rest intervals, pause/resume tests
│   └── workoutEngine.test.js     # Exercise filtering and non-coupling tests
├── app.json                      # Expo application manifest
├── eslint.config.js              # ESLint configuration with expo rules
└── package.json                  # Scripts and dependencies
```

---

## 7. Milestone 1 Completed Features

- [x] **Project Initialization**: Bootstrapped React Native with Expo SDK 58 and pure JavaScript.
- [x] **File-Based Routing**: Integrated Expo Router with a root stack and bottom tab navigation.
- [x] **Design System**: Established design tokens (`colors`, `typography`, `spacing`, `borderRadius`, `shadows`) with a dark athletic aesthetic and coral-red (`#FF5353`) muscle highlight.
- [x] **Reusable UI Library**: Built `Button`, `Card`, `Badge`, `EmptyState`, `ProgressBar`, `SectionHeader`, `ScreenContainer`, and `StatTile`.
- [x] **Welcome Screen**: Displaying brand vision, 3 value pillars, and entry points. No false weight-loss claims.
- [x] **Structured Onboarding Wizard**: 4-step flow collecting age, height, current weight, target weight, goal, activity level, dietary preference, available time, equipment, and exercise limitations.
- [x] **Dashboard (Home)**: Focus goal, current & target weight tiles, today's workout preview, daily nutrition benchmarks, and honest empty states.
- [x] **Nutrition Screen**: Clinical Mifflin-St Jeor calorie baseline, safe protein target (1.6g/kg), meal slots (Breakfast, Lunch, Snacks, Dinner), and meal plan access card.
- [x] **Workouts Screen**: Routine showcase ("Full Body Foundation"), difficulty chips, exercise catalog, access to exercise details, and workout history entry point.
- [x] **Progress Screen**: Transparent progress hub with honest empty states explaining longitudinal weight trends and workout frequency. Zero fabricated streaks.
- [x] **Profile Screen**: User avatar, goals, dietary preferences, measurements, reminder toggles, and data isolation privacy architecture.
- [x] **2D Anatomical Muscle Map**: Layered anterior (front) and posterior (back) anatomical illustration with dynamic coral-red (`#FF5353`) highlighting for targeted muscles.
- [x] **Guided Workout Player**: Functioning countdown state machine with automatic 15-second rest periods, auto-advancement, pause, resume, skip, stop, and restart controls.
- [x] **Food Logging Modal**: Portion calculator using deterministic nutritional data for common whole foods.
- [x] **Quality Assurance**: 20 automated unit tests passing (`npm test`), clean ESLint pass with 0 errors and 0 warnings (`npm run lint`), and verified Hermes Android compilation (`npx expo export --platform android`).

---

## 8. Known Limitations (Milestone 1 Scope)

- **Authentication**: Milestone 1 operates in local client preview mode. Passwords, session tokens, and encrypted user accounts are architectural contracts to be connected to the Node.js/Express backend in Milestone 2.
- **Data Persistence**: Changes are held in-memory via `AppStateContext` during the local session. Persistent SQLite/MySQL database synchronization will be introduced in subsequent milestones.
- **Local Android SDK**: While Hermes Android bundle export and static checks pass 100%, running on a local Android Emulator requires installing Android Studio / SDK platform-tools on the development machine, or scanning the QR code via Expo Go on a physical phone.

---

## 9. Next Recommended Milestone (Milestone 2)

**Milestone 2: Backend Architecture & Secure Authentication**
1. Initialize the Node.js + Express backend service with secure environment configuration (`.env`).
2. Set up MySQL database schemas with encrypted password hashing (bcrypt / Argon2) and strict user isolation.
3. Implement JWT / secure session authentication endpoints (`POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`).
4. Integrate persistent client storage (secure storage for auth tokens, SQLite for offline-first caching).
5. Synchronize onboarding profile data and user preferences with the remote database.
