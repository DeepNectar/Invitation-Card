# Wedding invitation

Next.js 15 (App Router), TypeScript, Tailwind 4, Framer Motion, shadcn-style UI, Supabase.

## Try the demo

    npm install
    npm run dev

Open http://localhost:3000. Code `AMORE2027`, password `demo1234`, accounts `guest@demo.com` and `admin@demo.com`
(or use the one-click links under the form). Demo replies are stored in your browser only, and Google sign-in,
sign-up and password reset need Supabase.

## Go live

1. Create a Supabase project. In the SQL editor run `supabase/schema.sql`, then `supabase/seed.sql`.
2. Copy `.env.example` to `.env.local` and add the project URL and anon key.
3. Authentication > URL configuration: set the Site URL and add `https://your-domain/auth/callback**`
   (and `http://localhost:3000/auth/callback**`) to the redirect URLs.
4. Authentication > Providers > Google: paste a client ID and secret from Google Cloud.
5. Sign up on the site, then make yourself a host:

       update public.profiles set role = 'admin' where email = 'you@example.com';

6. **Replace the demo code** and delete the sample replies:

       delete from public.invite_codes where code = 'AMORE2027';
       insert into public.invite_codes (code, invitation_id)
         values ('PICK-SOMETHING-LONG-AND-RANDOM', '00000000-0000-4000-8000-000000000001');
       delete from public.rsvps where user_id is null;

   Do not run `seed.sql` again afterwards without removing its code and sample rows.

## Make it yours

Names, date, copy and photos are in `src/content/invitation.ts`. With Supabase connected the site reads the
database, so after editing run `npm run seed:sql` and apply the `insert into public.invitations` statement.

## Access model

| Who | Invitation | RSVP | Dashboard |
| --- | --- | --- | --- |
| No code | no | no | no |
| Code only ("guest, view only") | read, if published | no | no |
| Account with redeemed code | read, if published | own reply | no |
| `role = 'admin'` | always | yes | yes |

Row-level security enforces this in the database; middleware and page checks are for redirects and UX.
"Pending" on the dashboard means invited accounts with no reply, plus rows you add with status `pending`.

## Before you send it out

- Anyone holding a code can view the invitation, so treat codes like keys. Set `expires_at` to shut a code off; `max_uses` only limits how many accounts can redeem it, not view-only access.
- Code checks are not rate-limited. Use long random codes, and add rate limiting on `/api/access` or in your
  host's firewall. The Supabase RPC endpoint is also public, so length is the real protection.
- Photos are Unsplash placeholders, and the venue is fictional. The gate photo and quote are visible to anyone.
- The reply-by date is shown to guests but not enforced.

## Security tests (plain local Postgres only, never on Supabase)

    psql -d scratch -f supabase/tests/auth_stub.sql -f supabase/schema.sql -f supabase/seed.sql -f supabase/tests/rls.test.sql
