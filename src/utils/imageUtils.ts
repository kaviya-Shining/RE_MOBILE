export async function fileToCompressedDataUrl(
  file: File,
  maxDimension = 1024
): Promise<{ dataUrl: string; mimeType: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read selected image file."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Unsupported image format."));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          if (width >= height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve({
            dataUrl: String(reader.result),
            mimeType: file.type || "image/jpeg",
          });
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const mimeType = "image/jpeg";
        const dataUrl = canvas.toDataURL(mimeType, 0.82);
        resolve({ dataUrl, mimeType });
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export async function urlToDataUrl(
  url: string
): Promise<{ dataUrl: string; mimeType: string }> {
  if (url.startsWith("data:")) {
    const match = url.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,/);
    return {
      dataUrl: url,
      mimeType: match?.[1] || "image/jpeg",
    };
  }
  const resp = await fetch(url);
  if (!resp.ok) {
    throw new Error("Unable to load sample device image.");
  }
  const blob = await resp.blob();
  const mimeType = blob.type || "image/jpeg";
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Failed to encode image."));
    reader.onload = () => {
      resolve({ dataUrl: String(reader.result), mimeType });
    };
    reader.readAsDataURL(blob);
  });
}
