(() => {
  window.AIStudioGenerator = {
    async generate(request) {
      if (!window.puter?.ai?.txt2img) {
        throw new Error("Puter AI non è caricato.");
      }

      const prompt = [
        request.prompt,
        "Tipo: " + (request.type || "Sfondo"),
        "Stile: " + (request.style || "Realistico"),
        "Formato: " + (request.ratio || "9:16"),
        "Immagine dettagliata e realistica."
      ].join(". ");

      const image = await window.puter.ai.txt2img(prompt);

      if (!image?.src) {
        throw new Error("Nessuna immagine ricevuta.");
      }

      return {
        ok: true,
        image
      };
    }
  };
})();
