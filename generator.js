(() => {
  window.AIStudioGenerator = {
    async generate(request) {
      if (!window.puter?.ai?.txt2img) {
        throw new Error("Puter AI non è caricato. Ricarica la pagina.");
      }

      const prompt = [
        request.type || "Immagine",
        request.prompt,
        "Stile: " + (request.style || "Realistico"),
        "Formato: " + (request.ratio || "9:16")
      ].join(". ");

      const image = await window.puter.ai.txt2img(prompt, true);

      if (!image) {
        throw new Error("Puter non ha restituito un'immagine.");
      }

      return {
        ok: true,
        image: image
      };
    }
  };
})();
