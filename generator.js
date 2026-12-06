(() => {
  window.AIStudioGenerator = {
    async generate(request) {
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
        "Professional composition, natural lighting, realistic details."
      ].join(". ");

      const url =
        "https://image.pollinations.ai/prompt/" +
        encodeURIComponent(prompt) +
        "?width=" + width +
        "&height=" + height +
        "&safe=true";

      const image = new Image();
      image.crossOrigin = "anonymous";

      await new Promise((resolve, reject) => {
        image.onload = resolve;
        image.onerror = () =>
          reject(new Error("Il generatore non ha risposto. Riprova più tardi."));
        image.src = url;
      });

      return {
        ok: true,
        image
      };
    }
  };
})();
