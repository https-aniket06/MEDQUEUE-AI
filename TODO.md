# MEDQUEUE — Fix Log & Status

## Root cause of "blank page" / all-tests-failing issue (found & fixed)
`src/lib/adminFirebase.ts` called `getDatabase(adminApp)` at module load time
with an undefined `databaseURL` (no `.env` was present in the shared build).
The Firebase Realtime Database SDK throws **synchronously** in that case.
Because `AuthAdmin.tsx` — which imports `adminFirebase.ts` — is statically
imported into `App.tsx` (not lazy-loaded), this exception was thrown while
the whole app bundle was still initializing, crashing React before any route
(including the public landing page) could render. This matches the
TestSprite report exactly: blank page, 0 interactive elements, on every route.

## Fixes applied
- [x] `src/lib/adminFirebase.ts` — wrapped Firebase init in try/catch with
      safe demo fallback config values; can no longer throw on import.
- [x] `src/lib/firebase.ts` — same guard applied defensively (was already
      unused elsewhere, but now safe if imported in future).
- [x] `src/pages/AuthAdmin.tsx` — replaced live Firebase Auth/Firestore calls
      with a localStorage-based mock admin directory (mirrors the pattern
      already used in `AuthPatient.tsx`). Seeded with a demo admin account.
- [x] `src/lib/api.ts` — `fetchHospitals`, `checkSymptoms`, `registerUser`,
      `loginUser` now gracefully fall back to realistic mock data / a
      rule-based responder when the backend/ml-service isn't reachable,
      instead of throwing.
- [x] Verified: `npx tsc --noEmit` clean, `npm run build` succeeds.
- [x] Verified root cause via isolated Node repro of the Firebase Database
      SDK throw (see fix commit notes / conversation).
- [x] Added `.env.example` and README "Demo Mode" instructions so the app
      runs with `npm install && npm run dev` alone — no backend, ML
      service, or Firebase project required.

## Recommended before presenting
- [ ] Re-run the TestSprite suite (or manually click through: Landing →
      Get Started → Patient/Admin auth → dashboard → queue actions) to
      reconfirm all previously-failing flows now render.
- [ ] Optional: if you want the real backend/ml-service running too for a
      richer demo, `cd backend && npm install && npm start` and
      `cd ml-service && pip install -r requirements.txt && python main.py`
      — the frontend will automatically prefer live data over mocks when
      those are reachable.
