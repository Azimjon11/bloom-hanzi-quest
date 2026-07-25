## Add email verification with a one-time code (OTP) on sign up

Right now registration creates an account immediately (auto-confirm is on) and there's no way to prove the email is real. You want the classic flow: user enters email → we send a 6-digit code → they type it in → account is confirmed and signed in.

### Flow

```text
Register form                Verify screen               Signed in
------------                 -------------               ---------
name + email + password  →   6-digit code input     →    redirect to /
      │                          │
      │  send OTP                │  verify OTP
      ▼                          ▼
Supabase Auth (email OTP)   Supabase Auth
```

### Changes

1. **Backend auth settings**
   - Turn `auto_confirm_email` OFF so Supabase actually requires verification.
   - Keep signups enabled, HIBP on.

2. **`src/routes/account.tsx` — Register mode**
   - On submit: call `supabase.auth.signUp({ email, password, options: { data: { display_name }, emailRedirectTo: window.location.origin } })`. With auto-confirm off, Supabase emails a 6-digit code (default OTP template).
   - Switch the panel to a new **Verify step** instead of the current "check your email" screen.

3. **New Verify step (same file, new sub-state)**
   - Inputs: 6-digit code (single input, `inputMode="numeric"`, `maxLength={6}`).
   - Submit: `supabase.auth.verifyOtp({ email, token: code, type: 'signup' })`. On success → toast + `navigate({ to: '/' })`.
   - "Resend code" button: `supabase.auth.resend({ type: 'signup', email })` with a 30s cooldown to avoid rate limits.
   - "Use a different email" link → back to the register form.
   - Friendly error mapping for `otp_expired`, `invalid_otp`, `over_email_send_rate_limit`.

4. **Sign-in mode**
   - No change to the happy path. If sign-in returns `email_not_confirmed`, auto-switch the panel into the Verify step for that email and trigger `resend` so the user can finish confirmation.

5. **Password validation**
   - Keep min-8 client check; surface HIBP "weak_password" via the existing `friendlyAuthError`.

### Notes

- No new tables, no schema changes, no edge functions. Supabase's built-in email OTP handles sending; we only change the client flow.
- We stay on the default Lovable auth email template (contains `{{ .Token }}`), so no email-template scaffolding is required. If you later want branded emails, that's a separate step.
- Rate limits: Supabase caps auth emails per hour; if a test loop hits `over_email_send_rate_limit`, we can raise it via `configure_auth`.
