// Turns a small moment of noticing into an image someone can keep or send.
type Card = { eyebrow: string; sentence: string; colors: string[]; footer?: string };

function wrap(ctx: CanvasRenderingContext2D, text: string, width: number) {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > width && line) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

export async function makeCard({ eyebrow, sentence, colors, footer = "sarena-playground.vercel.app" }: Card) {
  const size = 1080;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  await document.fonts.ready;

  ctx.fillStyle = "#f5f1e8";
  ctx.fillRect(0, 0, size, size);
  const spots = colors.length ? colors : ["#ba8dff"];
  spots.forEach((color, i) => {
    const x = size * (0.78 - i * 0.22);
    const y = size * (0.22 + i * 0.16);
    const glow = ctx.createRadialGradient(x, y, 0, x, y, size * 0.55);
    glow.addColorStop(0, `${color}cc`);
    glow.addColorStop(1, `${color}00`);
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, size, size);
  });

  ctx.fillStyle = "#303b30";
  ctx.font = "500 26px Outfit, system-ui, sans-serif";
  ctx.letterSpacing = "6px";
  ctx.fillText(eyebrow.toUpperCase(), 96, 140);
  ctx.letterSpacing = "0px";

  ctx.font = "italic 500 74px 'Playfair Display', Georgia, serif";
  const lines = wrap(ctx, sentence, size - 192);
  const top = size / 2 - (lines.length * 88) / 2 + 40;
  lines.forEach((line, i) => ctx.fillText(line, 96, top + i * 88));

  ctx.font = "400 26px Outfit, system-ui, sans-serif";
  ctx.fillStyle = "#303b30a0";
  ctx.fillText(footer, 96, size - 96);
  ctx.font = "italic 400 40px 'Playfair Display', Georgia, serif";
  ctx.fillStyle = "#303b30";
  ctx.fillText("Sarena", size - 96 - ctx.measureText("Sarena").width, size - 92);

  return new Promise<Blob>((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("No image"))), "image/png"));
}

/** Uses the system share sheet where it can take images, otherwise downloads the card. */
export async function keepCard(card: Card, filename = "a-moment.png") {
  const blob = await makeCard(card);
  const file = new File([blob], filename, { type: "image/png" });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: "A moment of noticing" });
      return "shared";
    } catch (error) {
      if ((error as DOMException).name === "AbortError") return "cancelled";
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 2000);
  return "saved";
}
