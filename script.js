(() => {
  const $ = id => document.getElementById(id);
  const GALLERY_KEY = "ai-studio-gallery-v1";

  let type = "Sfondo";
  let authMode = "login";
  let currentSession = null;

  function updateAuthUI(session) {
    currentSession = session;
    const loggedIn = !!session?.user;

    $("accountBtn").textContent = loggedIn ? "Account ✓" : "Account";
    $("topAccount").textContent = loggedIn ? "Account ✓" : "Accedi";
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

  // GENERAZIONE
  $("generate").onclick = async () => {
    const message = $("message");
    const button = $("generate");
    const prompt = $("prompt").value.trim();

    message.style.display = "block";

    if (!prompt) {
      message.textContent = "Scrivi prima una descrizione.";
      return;
    }

    if (!window.AIStudioGenerator || !window.AIStudioGallery) {
      message.textContent = "Generatore o galleria non disponibili.";
      return;
    }

    button.disabled = true;
    button.textContent = "✦ Generazione in corso...";
    message.textContent = "Sto creando la tua immagine...";

    try {
      const result = await window.AIStudioGenerator.generate({
        prompt,
        type,
        style: $("style").value,
        ratio: $("ratio").value
      });

      if (!result?.ok || !result.image?.src) {
        throw new Error("Immagine non ricevuta correttamente.");
      }

      const preview = document.createElement("img");
      preview.src = result.image.src;
      preview.style.cssText =
        "width:100%;height:100%;max-height:500px;object-fit:contain;border-radius:14px;";

      document.querySelector(".canvas").replaceChildren(preview);

      await window.AIStudioGallery.save(result.image);

      message.textContent = "Immagine creata e salvata! ✨";
      renderGallery();

    } catch (error) {
      message.textContent =
        "Errore: " + (error.message || "Generazione non riuscita.");
    } finally {
      button.disabled = false;
      button.textContent = "✦  Prepara la mia immagine";
    }
  };

  // GALLERIA
  function hideEmptyMessage(gallery, hasImages) {
    const titles = [...gallery.querySelectorAll("*")].filter(el =>
      el.children.length === 0 &&
      el.textContent.trim() === "La galleria è ancora vuota"
    );

    titles.forEach(title => {
      let parent = title;

      for (let i = 0; i < 6 && parent.parentElement; i++) {
        parent = parent.parentElement;

        if (
          parent.querySelector("button") &&
          parent.textContent.includes("Crea la prima immagine")
        ) {
          parent.style.display = hasImages ? "none" : "";
          break;
        }
      }
    });
  }

  function deleteImage(id) {
    if (!confirm("Vuoi eliminare questa immagine?")) return;

    try {
      const images = JSON.parse(
        localStorage.getItem(GALLERY_KEY) || "[]"
      );

      localStorage.setItem(
        GALLERY_KEY,
        JSON.stringify(images.filter(item => String(item.id) !== String(id)))
      );

      renderGallery();
    } catch {
      alert("Non è stato possibile eliminare l'immagine.");
    }
  }

  function renderGallery() {
    const gallery = $("galleryView");
    if (!gallery || !window.AIStudioGallery) return;

    const images = window.AIStudioGallery.list();

    gallery.querySelectorAll(".saved-images").forEach(el => el.remove());

    hideEmptyMessage(gallery, images.length > 0);

    const container = document.createElement("div");
    container.className = "saved-images";
    container.style.cssText =
      "display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;padding:12px;";

    if (!images.length) {
      container.textContent = "Non hai ancora immagini salvate.";
    } else {
      images.forEach(item => {
        const card = document.createElement("div");
        card.style.cssText =
          "display:flex;flex-direction:column;gap:8px;";

        const img = document.createElement("img");
        img.src = item.src;
        img.alt = "Immagine salvata";
        img.style.cssText =
          "width:100%;aspect-ratio:1/1;object-fit:cover;border-radius:12px;";

        const remove = document.createElement("button");
        remove.type = "button";
        remove.textContent = "Elimina";
        remove.style.cssText =
          "padding:9px;border:1px solid #7045a8;border-radius:9px;background:#21152f;color:white;";

        remove.onclick = () => deleteImage(item.id);

        card.appendChild(img);
        card.appendChild(remove);
        container.appendChild(card);
      });
    }

    gallery.appendChild(container);
  }

  // NAVIGAZIONE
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

      if (gallery) renderGallery();

      $("sidebar").classList.remove("open");
    };
  });

  $("backCreate").onclick = () =>
    document.querySelector('[data-view="create"]').click();

  $("menuBtn").onclick = () =>
    $("sidebar").classList.toggle("open");

  // ACCOUNT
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
      message.textContent =
        error.message || "Errore di autenticazione.";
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

  // PREMIUM
  $("premiumBtn").onclick = () =>
    $("premiumModal").classList.add("open");

  $("closePremium").onclick = () =>
    $("premiumModal").classList.remove("open");

  $("okPremium").onclick = () =>
    $("premiumModal").classList.remove("open");

  update();

  // SESSIONE
  if (window.AIStudioAuth?.isConfigured()) {
    window.AIStudioAuth.getSession()
      .then(updateAuthUI)
      .catch(() => updateAuthUI(null));

    window.AIStudioAuth.onAuthStateChange((_event, session) => {
      updateAuthUI(session);
    });
  }
})();
                        
