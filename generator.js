(() => {
  window.AIStudioGenerator = {
    async generate(request) {
      if (!window.puter?.ai?.txt2img) {
        throw new Error("Puter AI non è caricato. Ricarica la pagina.");
      }

      const ratios = {
        "9:16": [512, 768],
        "1:1": [512, 512],
        "16:9": [768, 432],
        "4:5": [512, 640]
      };

      const [width, height] =
        ratios[request.ratio] || ratios["9:16"];

      const prompt = [
        request.prompt,
        "Type: " + (request.type || "Image"),
        "Style: " + (request.style || "Photorealistic"),
        "High quality, detailed, professional composition."
      ].join(". ");

      try {
        const image = await puter.ai.txt2img(prompt, {
          model: "replicate:black-forest-labs/flux-schnell",
          width,
          height,
          output_megapixels: "0.25",
          steps: 1
        });

        if (!image) {
          throw new Error("Nessuna immagine ricevuta.");
        }

        image.style.width = "100%";
        image.style.height = "auto";
        image.style.objectFit = "contain";

        return { ok: true, image };
      } catch (error) {
        console.error(error);
        throw new Error(error.message || "Errore nella generazione.");
      }
    }
  };
})();
