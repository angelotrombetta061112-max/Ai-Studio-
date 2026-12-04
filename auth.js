
/* Supabase Auth - AI Studio */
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
        return { ok: false, message: "Supabase non disponibile." };
      }

      try {
        const result = mode === "register"
          ? await client.auth.signUp({ email, password })
          : await client.auth.signInWithPassword({ email, password });

        if (result.error) throw result.error;

        return {
          ok: true,
          message: mode === "register"
            ? "Registrazione completata. Controlla la tua email per confermare l'account."
            : "Accesso effettuato."
        };
      } catch (error) {
        return {
          ok: false,
          message: error.message || "Errore di autenticazione."
        };
      }
    },

    async getSession() {
      if (!configured()) return null;

      const { data, error } = await client.auth.getSession();

      if (error) throw error;

      return data.session;
    },

    onAuthStateChange(callback) {
      if (!configured()) return null;

      return client.auth.onAuthStateChange(callback);
    },

    async signOut() {
      if (!configured()) return { error: "Supabase non disponibile." };

      const { error } = await client.auth.signOut();

      return { error };
    },

    async googleAuth() {
      if (!configured()) {
        return { ok: false, message: "Supabase non disponibile." };
      }

      try {
        const { error } = await client.auth.signInWithOAuth({
          provider: "google",
          options: {
            redirectTo: location.origin + location.pathname
          }
        });

        if (error) throw error;

        return { ok: true, message: "Collegamento a Google in corso..." };
      } catch (error) {
        return {
          ok: false,
          message: error.message || "Errore Google."
        };
      }
    }
  };
})();
       
  
