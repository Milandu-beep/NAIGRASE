/**
 * Couleur dominante d'une affiche, assombrie si besoin pour que le texte blanc
 * du billet reste lisible. Renvoie null si l'image ne peut pas être lue.
 */
export async function extractPosterColor(src: string): Promise<string | null> {
  try {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = src;
    await img.decode();
    const size = 40;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return null;
    ctx.drawImage(img, 0, 0, size, size);
    const { data } = ctx.getImageData(0, 0, size, size);

    // Moyenne pondérée par la saturation : on privilégie les couleurs vives de l'affiche.
    let r = 0, g = 0, b = 0, w = 0;
    for (let i = 0; i < data.length; i += 4) {
      const [pr, pg, pb] = [data[i], data[i + 1], data[i + 2]];
      const max = Math.max(pr, pg, pb);
      const min = Math.min(pr, pg, pb);
      const sat = max === 0 ? 0 : (max - min) / max;
      const weight = 0.05 + sat * sat;
      r += pr * weight;
      g += pg * weight;
      b += pb * weight;
      w += weight;
    }
    let [cr, cg, cb] = [r / w, g / w, b / w];

    // Assombrit jusqu'à une luminance qui garantit un bon contraste avec le blanc.
    const lum = (x: number, y: number, z: number) => (0.2126 * x + 0.7152 * y + 0.0722 * z) / 255;
    while (lum(cr, cg, cb) > 0.28) {
      cr *= 0.88;
      cg *= 0.88;
      cb *= 0.88;
    }
    const hex = (v: number) => Math.round(v).toString(16).padStart(2, "0");
    return `#${hex(cr)}${hex(cg)}${hex(cb)}`;
  } catch {
    return null;
  }
}
