# Pending: Explotar-branded login emails (paused by the owner on 2026-12-02)

Goal: every auth email (signup confirm, login link, password reset, email change, invite)
comes from **Explotar IELTS Academy <explotar1@gmail.com>** with the Explotar logo, not Supabase.

## Already done
- Site URL = https://www.explotarielts.com
- Redirect URLs include https://www.explotarielts.com/** and https://explotarielts.com/**
- Google sign-in enabled and live
- Branded templates ready in this folder (1-confirm-signup … 5-invite)
- A Supabase access token (Auth Config + Project Settings, read-write) is saved on the
  Claude cloud environment for api.supabase.com

## Blocked on the owner (Supabase free plan needs custom SMTP before templates can change)
1. explotar1@gmail.com: turn on 2-Step Verification, then create an App password
   at https://myaccount.google.com/apppasswords (name: "Explotar website").
2. https://supabase.com/dashboard/project/hznqyyfxjqvfrtvsorop/auth/smtp → Enable custom SMTP:
   sender explotar1@gmail.com, name "Explotar IELTS Academy", host smtp.gmail.com, port 465,
   username explotar1@gmail.com, password = the App password → Save.

## Then Claude does (via Management API PATCH /v1/projects/hznqyyfxjqvfrtvsorop/config/auth)
- mailer_subjects_*: Confirm your Explotar account / Your Explotar login link /
  Reset your Explotar password / Confirm your new email / You're invited to Explotar IELTS Academy
- mailer_templates_*_content: the five HTML files in this folder
- Verify by sending a magic link to the owner's Gmail.

## Also pending (security)
- Rotate the Google OAuth client secret (the old one was shared in chat):
  Google Cloud → Google Auth Platform → Clients → Explotar Website → Add secret →
  put the new secret in Supabase → Auth → Providers → Google → Save → disable the old secret.
- Delete the first Supabase access token that had no Auth Config permission.
