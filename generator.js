(() => {
  window.AIStudioGenerator = {
    async generate(request) {
      if (!window.puter?.ai?.txt2img) {
        throw new Error("Puter AI non è caricato.");
      }

      const prompt = [
        request.prompt,
        "Tipo: " + (request.type || "Sfondo"),
        "Stile: " + (request.style || "Fotografico realistico"),
        "Fotografia professionale, resa estremamente naturale.",
        "Pelle con texture naturale e dettagli realistici.",
        "Illuminazione cinematografica e ombre coerenti.",
        "Colori realistici, profondità e dettagli accurati.",
        "Anatomia e proporzioni credibili.",
        "Evita effetto plastica, volti artificiali e dettagli deformati.",
        "Composizione fotografica professionale."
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
