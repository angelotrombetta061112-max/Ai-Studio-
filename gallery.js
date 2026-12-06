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

    const images = list();

    images.unshift({
      id: Date.now(),
      src: image.src,
      date: new Date().toISOString()
    });

    try {
      localStorage.setItem(KEY, JSON.stringify(images));
    } catch {
      throw new Error("Non riesco a salvare. Elimina qualche vecchia immagine.");
    }

    return true;
  }

  function remove(id) {
    const images = list().filter(item => item.id !== id);
    localStorage.setItem(KEY, JSON.stringify(images));
  }

  window.AIStudioGallery = {
    list,
    save,
    remove
  };
})();
