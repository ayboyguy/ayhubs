(function () {
  if (!window.supabase || !window.supabase.createClient) {
    throw new Error("Supabase JS did not load. Check the Supabase CDN script.");
  }

  window.ayhubsSupabase = window.supabase.createClient(
    "https://dzznvswxecumbvnmixax.supabase.co",
    "sb_publishable_lEcJQzjB0OVMlHLtQN11NA_QcDyR8qI"
  );
})();
