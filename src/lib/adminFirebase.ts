import { initializeApp, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";
import { getDatabase, type Database } from "firebase/database";

// NOTE: This project currently runs in DEMO MODE — no live Firebase project
// is configured (see AuthAdmin.tsx, which uses a localStorage-based mock
// admin directory instead of these exports). The block below is guarded so
// that even without real VITE_ADMIN_FIREBASE_* env vars, importing this
// module can never throw and crash the whole app. If you wire up a real
// Firebase project later, just populate the env vars in `.env` — no code
// changes needed here.
const adminFirebaseConfig = {
    apiKey: import.meta.env.VITE_ADMIN_FIREBASE_API_KEY || "demo-api-key",
    authDomain: import.meta.env.VITE_ADMIN_FIREBASE_AUTH_DOMAIN || "demo-project.firebaseapp.com",
    databaseURL: import.meta.env.VITE_ADMIN_FIREBASE_DATABASE_URL || "https://demo-project-default-rtdb.firebaseio.com",
    projectId: import.meta.env.VITE_ADMIN_FIREBASE_PROJECT_ID || "demo-project",
    storageBucket: import.meta.env.VITE_ADMIN_FIREBASE_STORAGE_BUCKET || "demo-project.appspot.com",
    messagingSenderId: import.meta.env.VITE_ADMIN_FIREBASE_MESSAGING_SENDER_ID || "000000000000",
    appId: import.meta.env.VITE_ADMIN_FIREBASE_APP_ID || "1:000000000000:web:0000000000000000000000",
    measurementId: import.meta.env.VITE_ADMIN_FIREBASE_MEASUREMENT_ID
};

let adminApp: FirebaseApp | null = null;
let adminAuth: Auth | null = null;
let adminDb: Firestore | null = null;
let adminRtdb: Database | null = null;

try {
    adminApp = initializeApp(adminFirebaseConfig, "adminApp");
    adminAuth = getAuth(adminApp);
    adminDb = getFirestore(adminApp);
    adminRtdb = getDatabase(adminApp);
} catch (err) {
    console.warn("[adminFirebase] Skipping Firebase initialization (demo mode / invalid config):", err);
}

export { adminAuth, adminDb, adminRtdb };
export default adminApp;
