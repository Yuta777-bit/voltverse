// Vercel proxies Firebase helpers so redirect storage stays first-party.
export const sameOriginAuth =
  import.meta.env.PROD &&
  location.protocol === "https:" &&
  (import.meta.env.VERCEL_HOSTED || location.hostname.endsWith(".vercel.app"));
export const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: sameOriginAuth
    ? location.host
    : import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
};
export const enabled = [
  config.apiKey,
  config.projectId,
  config.authDomain,
  config.appId,
].every(Boolean);
