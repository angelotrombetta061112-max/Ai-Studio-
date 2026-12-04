(() => {
  const $ = id => document.getElementById(id);
  let type = "Sfondo";
  let authMode = "login";
  let currentSession = null;

  function updateAuthUI(session) {
    currentSession = session;
    const loggedIn = !!session?.user;

    $("accountBtn").textContent = loggedIn ? "Account ✓" : "Account";
    $("topAccount").textContent = loggedIn ? "Account ✓" : "Account";

    $("authTitle").textContent = loggedIn
      ? "Account connesso"
      : "Accedi al tuo spazio creativo";

    $("authMessage").textContent = loggedIn
      ? "Connesso come " + session.user.email
      : "";

    $("submitAuth").textContent = loggedIn
      ? "Esci dall'account"
      : authMode === "register" ? "Crea account" : "Accedi";

    document.querySelectorAll(".tab").forEach(tab => {
      tab.disabled = loggedIn;
    });
  }

  $("prompt").addEventListener("input", () => {
    $("count").textContent = $("prompt").value.length + "/1200";
  });

  document.querySelectorAll(".choice").forEach(b => {
    b.onclick = () => {
      document.querySelectorAll(".choice").forEach(x =>
        x.classList.remove("selected")
      );
      b.classList.add("selected");
      type = b.dataset.type || b.textContent.trim();
    };
  });

  function update() {
    const labels = {
      "9:16": "Verticale · 9:16",
      "1:1": "Quadrato · 1:1",
      "16:9": "Orizzontale · 16:9",
      "4:5": "Ritratto · 4:5"
    };

    $("previewRatio").textContent = labels[$("ratio").value];
    $("previewStyle").textContent = $("style").value;
  }

  $("ratio").onchange = update;
  $("style").onchange = update;

  $("generate").onclick = () => {
    const m = $("message");
    m.style.display = "block";
    m.textContent = $("prompt").value.trim()
      ? "Richiesta preparata (" + type + "). La generazione AI deve ancora essere collegata."
      : "Scrivi prima una descrizione.";
  };

  document.querySelectorAll(".nav").forEach(b => {
    b.onclick = () => {
      const gallery = b.dataset.view === "gallery";

      $("createView").classList.toggle("active", !gallery);
      $("galleryView").classList.toggle("active", gallery);

      document.querySelectorAll(".nav").forEach(x =>
        x.classList.toggle("active", x === b)
      );

      $("pageName").textContent = gallery
        ? "La mia galleria"
        : "Crea immagine";

      $("sidebar").classList.remove("open");
    };
  });

  $("backCreate").onclick = () =>
    document.querySelector('[data-view="create"]').click();

  $("menuBtn").onclick = () =>
    $("sidebar").classList.toggle("open");

  const open = () => {
    updateAuthUI(currentSession);
    $("authModal").classList.add("open");
  };

  $("accountBtn").onclick = open;
  $("topAccount").onclick = open;

  $("closeAuth").onclick = () =>
    $("authModal").classList.remove("open");

  $("authModal").onclick = e => {
    if (e.target === $("authModal")) {
      $("authModal").classList.remove("open");
    }
  };

  document.querySelectorAll(".tab").forEach(b => {
    b.onclick = () => {
      if (currentSession) return;

      document.querySelectorAll(".tab").forEach(x =>
        x.classList.toggle("active", x === b)
      );

      authMode = b.dataset.mode;

      const register = authMode === "register";

      $("authTitle").textContent = register
        ? "Crea il tuo account"
        : "Accedi al tuo spazio creativo";

      $("submitAuth").textContent = register
        ? "Crea account"
        : "Accedi";

      $("authMessage").textContent = "";
    };
  });

  $("authForm").onsubmit = async e => {
    e.preventDefault();

    const message = $("authMessage");
    const button = $("submitAuth");

    if (!window.AIStudioAuth ||
        !window.AIStudioAuth.isConfigured()) {
      message.textContent = "Supabase non disponibile.";
      return;
    }

    button.disabled = true;

    try {
      if (currentSession) {
        const result = await window.AIStudioAuth.signOut();

        if (result.error) throw new Error(result.error);

        updateAuthUI(null);
        message.textContent = "Hai effettuato la disconnessione.";
        return;
      }

      message.textContent = "Operazione in corso...";

      const result = await window.AIStudioAuth.emailAuth(
        $("email").value.trim(),
        $("password").value,
        authMode
      );

      message.textContent = result.message;

      if (result.ok) {
        const session = await window.AIStudioAuth.getSession();
        updateAuthUI(session);

        if (session) {
          $("authModal").classList.remove("open");
        }
      }
    } catch (error) {
      message.textContent = error.message || "Errore di autenticazione.";
    } finally {
      button.disabled = false;
    }
  };

  $("google").onclick = async () => {
    if (!window.AIStudioAuth) return;

    $("authMessage").textContent = "Collegamento a Google in corso...";

    const result = await window.AIStudioAuth.googleAuth();
    $("authMessage").textContent = result.message;
  };

  $("premiumBtn").onclick = () =>
    $("premiumModal").classList.add("open");

  $("closePremium").onclick = () =>
    $("premiumModal").classList.remove("open");

  $("okPremium").onclick = () =>
    $("premiumModal").classList.remove("open");

  update();

  if (window.AIStudioAuth?.isConfigured()) {
    window.AIStudioAuth.getSession()
      .then(updateAuthUI)
      .catch(() => updateAuthUI(null));

    window.AIStudioAuth.onAuthStateChange((_event, session) => {
      updateAuthUI(session);
    });
  }
})();
      
