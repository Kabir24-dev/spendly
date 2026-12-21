// Read from .env at the moment Expo starts. Restart with `npx expo start -c` after changing it.
const url = process.env.EXPO_PUBLIC_API_URL;

if (!url) {
  throw new Error(
    'EXPO_PUBLIC_API_URL is missing. Add it to .env, then restart Expo with: npx expo start -c'
  );
}

// Remove a trailing slash, so "/api/" and "/api" both work
export const API_URL: string = url.replace(/\/+$/, '');

// A request that takes longer than this fails instead of hanging forever
export const REQUEST_TIMEOUT_MS = 10_000;