export function SetupNotice() {
  return (
    <main className="grid min-h-svh place-items-center px-6 text-center">
      <div className="max-w-md">
        <h1 className="font-display text-5xl font-light">Almost ready</h1>
        <p className="mt-5 text-mist">
          Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY, or set NEXT_PUBLIC_DEMO_MODE=true, then rebuild.
        </p>
      </div>
    </main>
  );
}
