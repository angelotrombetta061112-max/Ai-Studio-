(() => {
  const KEY = "ai-studio-gallery-v1";

  function list() {
    try {
      return JSON.parse(localStorage.getItem(KEY) || "[]");
    } catch {
      return [];
    }
  }

  async function save(image) {
    if (!image || !image.src) {
      throw new Error("Immagine non valida.");
    }

    let src = image.src;

    try {
      const response = await fetch(src);
      const blob = await response.blob();

      src = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
    } catch {
      // Se il server non permette il download, prova a conservare l'URL.
    }

    const images = list();
    images.unshift({
      id: Date.now(),
      src,
      date: new Date().toISOString()
    });

    try {
      localStorage.setItem(KEY, JSON.stringify(images));
    } catch {
      throw new Error("Memoria del telefono piena. Immagine non salvata.");
    }

    return true;
  }

  window.AIStudioGallery = { list, save };
})();
