# QuickBite — Fast, Scannable Recipe Discovery App

**Course:** IN3210 Mobile Applications Development — Assignment 2  
**Index Number:** 234220L  
**Domain & Twist:** Domain 0 (Food & Recipes) · Twist 2 (Infinite Scroll)

---

## Overview
QuickBite is a cross-platform mobile recipe discovery application built with **React Native (Expo)** and **TypeScript** for students and busy cooks who want to know how fast and how difficult a meal is before opening it. Every recipe card highlights the dish thumbnail, title, difficulty badge (`Easy` / `Medium` / `Hard`), and total time (`prepTimeMinutes + cookTimeMinutes`), paired with a tactile Reanimated heart toggle.

## Core Features
- **Authentication & Hardware-Backed Token Storage:** Login (`POST /auth/login`) and simulated registration (`POST /users/add`) via DummyJSON, validated with `react-hook-form` + `zod`. Session tokens are stored securely in `expo-secure-store` (with a `localStorage` fallback on web) and hydrated automatically on app launch.
- **Infinite Scroll Feed (`GET /recipes?limit=10&skip=X`):** `FlatList` loads 10 recipes per page via `onEndReached`, displays a footer spinner while fetching, supports pull-to-refresh (`skip=0`), deduplicates pages by `recipe.id` using a `Map`, and displays an end-of-list indicator when all recipes are loaded.
- **Typed Recipe Details (`GET /recipes/{id}`):** Receives only `{ recipeId: number }` via typed React Navigation params and renders a hero image, quick stats grid (Total Time, Servings, Calories, Difficulty), **What You Need** ingredients list, and **How to Make It** numbered steps.
- **Persistent Favourites:** Redux Toolkit manages saved recipes and syncs changes to `AsyncStorage` so favourites survive app restarts.
- **Bonus Animation:** `AnimatedFavouriteButton` uses `react-native-reanimated` (`withSequence`, `withSpring`, `interpolateColor`) for spring scale and color transitions on both Home cards and the Details screen.

## Setup & Running Locally

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Start the Expo development server:**
   ```bash
   npx expo start
   ```
3. **Run on a device or emulator:** Scan the QR code with Expo Go (Android / iOS), or press `a`, `i`, or `w` in the terminal.

   Use the **Use DummyJSON Demo Account (emilys)** button on the Login screen, or register a new simulated account.
4. **Run the TypeScript check and Jest unit tests:**
   ```bash
   npx tsc --noEmit
   npm test
   ```

## Architecture & Folder Structure

```text
src/
├── api/
│   └── httpClient.ts                 # Shared Axios instance with bearer token interceptor
├── app/
│   ├── hooks.ts                      # Typed useAppDispatch & useAppSelector hooks
│   └── store.ts                      # Redux Toolkit store configuration
├── features/
│   ├── auth/                         # DummyJSON auth API, Zod schemas, authSlice, Login & Register screens
│   ├── recipes/                      # DummyJSON recipes API, Map deduplicator, recipesSlice, RecipeCard, Home & Details screens
│   └── favourites/                   # Reanimated AnimatedFavouriteButton, favouritesSlice, FavouritesScreen
├── navigation/
│   └── AppNavigator.tsx              # AuthStack, HomeStack, and MainTabs (HomeTab & FavouritesTab)
├── storage/
│   ├── secureStorage.ts              # expo-secure-store session persistence
│   └── favouritesStorage.ts          # AsyncStorage favourites persistence
└── theme/
    └── tokens.ts                     # Centralized colors, spacing, and border radii
__tests__/
├── validation.test.ts                # Auth Zod schema tests
├── deduplicate.test.ts               # Infinite scroll ID deduplication tests
└── favouritesSlice.test.ts           # Favourites reducer & hydration tests
```

## Key Technical Decisions

- **DummyJSON Recipes API vs. TheMealDB:** DummyJSON natively supports `limit` and `skip` pagination parameters, returns `total` for accurate end-of-list detection, provides recipe preparation and cooking data, and shares the same host as the authentication API.
- **Redux Toolkit (`createAsyncThunk`) vs. RTK Query:** Explicit thunks and slice reducers provide transparent control over loading, `loadingMore`, and refreshing states alongside custom `Map`-based ID deduplication.
- **Storage Separation (`expo-secure-store` vs. `AsyncStorage`):** Sensitive authentication tokens are isolated in encrypted device storage (`expo-secure-store`), whereas non-sensitive favourite recipe objects are persisted in AsyncStorage for fast offline rendering.

## Screenshots

### 1. Login Screen

Displays the login interface with Zod validation and demo account functionality.

![Login Screen](docs/screenshots/login.png)

### 2. Home Feed

Displays the recipe feed with scannable recipe cards, difficulty badges, cooking times, and infinite scrolling.

![Home Feed](docs/screenshots/home-feed.png)

### 3. Recipe Details

Displays recipe information, including total time, servings, calories, difficulty, ingredients, and cooking instructions.

![Recipe Details](docs/screenshots/details.png)

### 4. Favourites

Displays saved recipes and demonstrates persistence across application restarts.

![Favourites](docs/screenshots/favourites.png)

## AI Usage Log

AI tools (Gemini) were used during development as a coding pair-programmer for:

1. Scaffolding TypeScript interfaces, Redux Toolkit slices (`authSlice`, `recipesSlice`, `favouritesSlice`), and Zod validation schemas.
2. Designing the `react-native-reanimated` spring scale and color-interpolation micro-interaction (`AnimatedFavouriteButton`).
3. Writing initial Jest unit test cases for Zod validation, pagination deduplication, and Redux reducer logic.

### Refactors & Corrections Made to AI Output

1. **Domain & API Realignment (TheMealDB Restaurants → DummyJSON Recipes + Infinite Scroll):**
   - *Initial AI drift:* During project migration to Expo, an AI suggestion scaffolded a restaurant-browsing model backed by TheMealDB without pagination.
   - *Manual correction:* Refactored the data layer and UI back to the project specification using `https://dummyjson.com/recipes` with `limit=10` and `skip` pagination, `Map<number, Recipe>` ID deduplication in `src/features/recipes/utils/deduplicate.ts`, and `GET /recipes/{id}` fetching in `RecipeDetailsScreen`.
2. **Cross-Platform Secure Storage Compatibility (`src/storage/secureStorage.ts`):**
   - *Issue:* `expo-secure-store` threw `ExpoSecureStore.default.setValueWithKeyAsync is not a function` when previewing on Expo Web because `SecureStore` is native-only.
   - *Fix:* Added a `Platform.OS === 'web'` fallback to `window.localStorage` while preserving native encrypted `SecureStore` on Android and iOS.
3. **React Hook Form + React Native `Pressable` TypeScript Mismatch:**
   - *Issue:* Passing `handleSubmit(onSubmit)` directly to `Pressable`'s `onPress` caused a `ts(2322)` signature conflict between `BaseSyntheticEvent` and `GestureResponderEvent`.
   - *Fix:* Wrapped `void handleSubmit(onSubmit)()` inside an explicit `onPress` arrow function on both `LoginScreen` and `RegisterScreen`.
4. **Typed Nested Navigation Params (`MainTabParamList`):**
   - *Issue:* Navigating from `FavouritesScreen` to `HomeTab -> RecipeDetails` failed type checking (`ts(2345)`) when `HomeTab` was typed as `undefined`.
   - *Fix:* Typed `HomeTab: NavigatorScreenParams<HomeStackParamList>` so nested `{ screen: 'RecipeDetails', params: { recipeId } }` calls are strictly type-checked.