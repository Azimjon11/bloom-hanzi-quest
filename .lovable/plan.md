## Diagnosis

I tested sign-up/sign-in directly against the backend. Two things are blocking real users:

1. **Email confirmation is required.** A new account is created but `signInWithPassword` immediately returns `Email not confirmed`, so the register flow appears to succeed and the very next sign-in fails — this is the "not working" the user is hitting.
2. **Leaked-password (HIBP) check is on.** Common passwords like `password123` are rejected with `Password is known to be weak…`. Good for security, but the form doesn't hint at password rules, so users see a confusing toast.

The client code itself (`account.tsx`, `useAuth`) is fine — the issue is auth settings + missing UX cues.

## Fix

1. **Enable auto-confirm email** via `supabase--configure_auth` (`auto_confirm_email: true`, keep HIBP on, signups on, no anonymous). New registrations then produce an active session immediately.
2. **Improve the auth form UX** in `src/routes/account.tsx`:
   - Require min 8 chars on password, add a helper line: "At least 8 characters. Avoid common passwords."
   - After successful sign-up, if a session exists redirect to `/` (dashboard); if not, show a "check your email" state instead of a misleading success toast.
   - Map common Supabase error codes (`invalid_credentials`, `weak_password`, `user_already_exists`, `email_not_confirmed`) to friendly messages.
3. **No schema, backend, or design-system changes.**

## Verification

Run sign-up + immediate sign-in from the preview with a strong password and confirm a session is returned; run sign-in with a wrong password and confirm the friendly error appears.
