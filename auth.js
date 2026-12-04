
/* Supabase Auth: usare SOLO Project URL e public publishable key.
   Mai inserire la service_role key. */
(() => {
  const SUPABASE_URL = "https://sbddbtslebypwespsgeg.supabase.co";
  const SUPABASE_ANON_KEY = "sb_publishable_Bq56jdlW_15QewfUdVxOdg_c6a9_H0N";

  let client = null;

  const configured = () =>
    !!(SUPABASE_URL && SUPABASE_ANON_KEY && window.supabase);

  if (configured()) {
    client = window.supabase.createClient(
      SUPABASE_URL,
      SUPABASE_ANON_KEY
    );
  }

  window.AIStudioAuth = {
    isConfigured: configured,

    async emailAuth(email, password, mode) {
      if (!configured()) {
        return {
          ok: false,
          message: "Supabase non configurato."
        };
      }

      try {
        const r = mode === "register"
          ? await client.auth.signUp({ email, password })
          : await client.auth.signInWithPassword({ email, password });

        if (r.error) throw r.error;

        return {
          ok: true,
          message: "Operazione completata. Controlla la tua email se richiesta."
        };
      } catch (e) {
        return {
          ok: false,
          message: e.message || "Errore di autenticazione."
        };
      }
    },

    async googleAuth() {
      if (!configured()) {
        return {
          ok: false,
          message: "Google OAuth non ancora configurato."
        };
      }

      try {
        const { error } = await client.auth.signInWithOAuth({
          provider: "google",
          options: {
            redirectTo: location.origin + location.pathname
          }
        });

        if (error) throw error;

        return {
          ok: true,
          message: "Reindirizzamento a Google."
        };
      } catch (e) {
        return {
          ok: false,
          message: e.message
        };
      }
    }
  };
})();
