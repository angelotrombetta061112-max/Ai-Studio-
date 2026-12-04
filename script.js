(() => {
  const $ = id => document.getElementById(id);
  let type = "Sfondo";
  let authMode = "login";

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
      ? "Richiesta preparata (" + type + "). Per generare immagini vere dobbiamo collegare un servizio AI sicuro al server."
      : "Scrivi prima una descrizione.";
  };

  document.querySelectorAll(".nav").forEach(b => {
    b.onclick = () => {
      const g = b.dataset.view === "gallery";

      $("createView").classList.toggle("active", !g);
      $("galleryView").classList.toggle("active", g);

      document.querySelectorAll(".nav").forEach(x =>
        x.classList.toggle("active", x === b)
      );

      $("pageName").textContent = g
        ? "La mia galleria"
        : "Crea immagine";

      $("sidebar").classList.remove("open");
    };
  });

  $("backCreate").onclick = () =>
    document.querySelector('[data-view="create"]').click();

  $("menuBtn").onclick = () =>
    $("sidebar").classList.toggle("open");

  const open = () => $("authModal").classList.add("open");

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
      message.textContent =
        "Supabase non disponibile. Controlla la configurazione.";
      return;
    }

    button.disabled = true;
    message.textContent = "Operazione in corso...";

    try {
      const result = await window.AIStudioAuth.emailAuth(
        $("email").value.trim(),
        $("password").value,
        authMode
      );

      message.textContent = result.message;

    } catch (error) {
      message.textContent =
        error.message || "Si è verificato un errore.";
    } finally {
      button.disabled = false;
    }
  };

  $("google").onclick = async () => {
    const message = $("authMessage");

    if (!window.AIStudioAuth ||
        !window.AIStudioAuth.isConfigured()) {
      message.textContent = "Supabase non disponibile.";
      return;
    }

    message.textContent = "Collegamento a Google in corso...";

    try {
      const result = await window.AIStudioAuth.googleAuth();
      message.textContent = result.message;
    } catch (error) {
      message.textContent =
        error.message || "Errore durante l'accesso Google.";
    }
  };

  $("premiumBtn").onclick = () =>
    $("premiumModal").classList.add("open");

  $("closePremium").onclick = () =>
    $("premiumModal").classList.remove("open");

  $("okPremium").onclick = () =>
    $("premiumModal").classList.remove("open");

  update();
})();
        
