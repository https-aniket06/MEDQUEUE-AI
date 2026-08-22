import { initializeApp, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";

// NOTE: Not currently imported anywhere in this demo build (patient auth
// uses a localStorage mock in AuthPatient.tsx). Guarded the same way as
// adminFirebase.ts so this can never crash the app on import, whether or
// not VITE_FIREBASE_API_KEY is set.
const firebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "demo-api-key",
    authDomain: "trithon-e6073.firebaseapp.com",
    projectId: "trithon-e6073",
    storageBucket: "trithon-e6073.firebasestorage.app",
    messagingSenderId: "889783456532",
    appId: "1:889783456532:web:004b8cb6de1d06f7656801",
    measurementId: "G-RG6SQYLV4E"
};

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;

try {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
} catch (err) {
    console.warn("[firebase] Skipping Firebase initialization (demo mode / invalid config):", err);
}

// Analytics requires a real API key to avoid noisy network errors in demo
// mode, so it's intentionally left uninitialized here.
export const analytics = null;
export { auth, db };
export default app;
