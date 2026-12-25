export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export const hasSupabase = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

/**
 * Demo mode has no real security (anyone can pick the admin account), so a
 * production build only allows it when you ask for it explicitly.
 */
export const isDemo =
  !hasSupabase &&
  (process.env.NODE_ENV !== "production" || process.env.NEXT_PUBLIC_DEMO_MODE === "true");

export const DEMO = {
  code: "AMORE2027",
  password: "demo1234",
  member: "guest@demo.com",
  admin: "admin@demo.com",
};

export const COOKIE = {
  demo: "demo_session",
  demoPublished: "demo_published",
  guestCode: "guest_code",
  pendingCode: "pending_code",
};
