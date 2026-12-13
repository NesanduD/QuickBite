```markdown
# AI Usage Log — QuickBite (IN3210 Assignment 2)

## Overview of AI Assistance
AI tools (Gemini) were used during development as a coding pair-programmer for:
1. Scaffolding TypeScript interfaces, Redux Toolkit slices (`authSlice`, `recipesSlice`, `favouritesSlice`), and Zod validation schemas.
2. Designing the `react-native-reanimated` spring scale and color-interpolation micro-interaction (`AnimatedFavouriteButton`).
3. Writing initial Jest unit test cases for Zod validation, pagination deduplication, and Redux reducer logic.

## Concrete Refactors & Corrections Made to AI Output
1. **Domain & API Realignment (TheMealDB Restaurants → DummyJSON Recipes + Infinite Scroll):**
  - *Initial AI Drift:* During project migration to Expo, an AI suggestion scaffolded a restaurant-browsing model backed by TheMealDB without pagination.
  - *Manual Correction:* Refactored the data layer and UI back to the project specification using `https://dummyjson.com/recipes` with `limit=10` and `skip` pagination, `Map<number, Recipe>` ID deduplication in `src/features/recipes/utils/deduplicate.ts`, and `GET /recipes/{id}` fetching in `RecipeDetailsScreen`.
2. **Cross-Platform Secure Storage Compatibility (`src/storage/secureStorage.ts`):**
  - *Issue:* `expo-secure-store` threw `ExpoSecureStore.default.setValueWithKeyAsync is not a function` when previewing on Expo Web because `SecureStore` is native-only.
  - *Fix:* Added a `Platform.OS === 'web'` fallback to `window.localStorage` while preserving native encrypted `SecureStore` on Android and iOS.
3. **React Hook Form + React Native `Pressable` TypeScript Mismatch:**
  - *Issue:* Passing `handleSubmit(onSubmit)` directly to `Pressable`'s `onPress` caused a `ts(2322)` signature conflict between `BaseSyntheticEvent` and `GestureResponderEvent`.
  - *Fix:* Wrapped `void handleSubmit(onSubmit)()` inside an explicit `onPress` arrow function on both `LoginScreen` and `RegisterScreen`.
4. **Typed Nested Navigation Params (`MainTabParamList`):**
  - *Issue:* Navigating from `FavouritesScreen` to `HomeTab -> RecipeDetails` failed type checking (`ts(2345)`) when `HomeTab` was typed as `undefined`.
  - *Fix:* Typed `HomeTab: NavigatorScreenParams<HomeStackParamList>` so nested `{ screen: 'RecipeDetails', params: { recipeId } }` calls are strictly type-checked.