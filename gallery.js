(() => {
  const DB_NAME = "AIStudioDatabase";
  const STORE_NAME = "images";

  function openDB() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, 1);

      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: "id" });
        }
      };

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async function list() {
    const db = await openDB();

    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, "readonly");
      const request = transaction.objectStore(STORE_NAME).getAll();

      request.onsuccess = () => {
        resolve(request.result.sort((a, b) => b.id - a.id));
      };

      request.onerror = () => reject(request.error);
      transaction.oncomplete = () => db.close();
    });
  }

  async function save(image) {
    if (!image?.src) {
      throw new Error("Immagine non valida.");
    }

    const response = await fetch(image.src);
    if (!response.ok) {
      throw new Error("Impossibile recuperare l'immagine.");
    }

    const blob = await response.blob();

    if (!blob.type.startsWith("image/")) {
      throw new Error("Il file ricevuto non è un'immagine.");
    }

    const db = await openDB();

    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, "readwrite");

      transaction.objectStore(STORE_NAME).put({
        id: Date.now(),
        src: blob,
        date: new Date().toISOString()
      });

      transaction.oncomplete = () => {
        db.close();
        resolve(true);
      };

      transaction.onerror = () => {
        db.close();
        reject(new Error("Spazio disponibile insufficiente o errore di salvataggio."));
      };

      transaction.onabort = () => {
        db.close();
        reject(new Error("Salvataggio interrotto."));
      };
    });
  }

  async function remove(id) {
    const db = await openDB();

    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, "readwrite");
      transaction.objectStore(STORE_NAME).delete(Number(id));

      transaction.oncomplete = () => {
        db.close();
        resolve(true);
      };

      transaction.onerror = () => {
        db.close();
        reject(transaction.error);
      };
    });
  }

  window.AIStudioGallery = { list, save, remove };
})();
                       
