(() => {
  window.AIStudioGenerator = {
    async generate(request) {
      if (!window.puter?.ai?.txt2img) {
        throw new Error("Puter AI non è caricato.");
      }

      const prompt = [
        request.prompt,
        "Tipo di immagine: " + (request.type || "Sfondo"),
        "Direzione artistica: " + (request.style || "Fotografico realistico"),
        "Crea un'immagine dall'aspetto di una fotografia professionale.",
        "Illuminazione naturale e coerente, ombre realistiche.",
        "Texture dettagliate, colori naturali e profondità cinematografica.",
        "Proporzioni anatomiche credibili e dettagli accurati.",
        "Evita l'aspetto artificiale, la pelle plastificata e i dettagli deformati.",
        "Composizione curata, alta definizione."
      ].join(". ");

      const image = await window.puter.ai.txt2img(prompt, {
        model: "gpt-image-2.6-flare",
        quality: "high",
        aspect_ratio: request.ratio || "9:16"
      });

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
