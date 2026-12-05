(function () {
  const client = window.ayhubsSupabase;
  const loginPath = document.location.pathname.includes("/bossman/dashboard/")
    ? "../code.html"
    : "./code.html";
  const dashboardPath = document.location.pathname.includes("/bossman/dashboard/")
    ? "./code.html"
    : "../bossman/dashboard/code.html";

  window.ayhubsAdminReady = (async function () {
    if (!client) {
      console.error("Supabase client is unavailable; the admin console cannot verify access.");
      window.location.replace(loginPath);
      return null;
    }

    const { data: sessionData, error: sessionError } = await client.auth.getSession();
    if (sessionError) {
      console.error("Could not verify the admin session:", sessionError.message);
      window.location.replace(loginPath);
      return null;
    }

    const session = sessionData.session;
    if (!session) {
      window.location.replace(loginPath);
      return null;
    }

    const { data: membership, error: membershipError } = await client
      .from("admin_users")
      .select("user_id")
      .eq("user_id", session.user.id)
      .maybeSingle();

    if (membershipError || !membership) {
      if (membershipError) console.error("Could not verify admin access:", membershipError.message);
      await client.auth.signOut();
      window.location.replace(loginPath);
      return null;
    }

    return session.user;
  })();

  const logoutLink = document.querySelector('a[href*="admin-login"], a[href*="admin_login"]');
  if (logoutLink) {
    logoutLink.href = loginPath;
    logoutLink.addEventListener("click", async function (event) {
      event.preventDefault();
      const { error } = await client.auth.signOut();
      if (error) {
        console.error("Could not sign out:", error.message);
        window.alert("Sign out failed. Please try again.");
        return;
      }
      window.location.replace(loginPath);
    });
  }

  client.auth.onAuthStateChange(function (event, session) {
    if (event === "SIGNED_OUT" && !window.location.pathname.endsWith("/bossman/code.html")) {
      window.location.replace(loginPath);
    }
    if (event === "SIGNED_IN" && window.location.pathname.endsWith("/bossman/code.html")) {
      window.location.replace(dashboardPath);
    }
  });
})();
