// SVG path of pine trees along a ridge. The numbers are spread out by a fixed formula, so every render looks the same.
export const treeLine = (count, baseY, height, width = 800) =>
  Array.from({ length: count }, (_, i) => {
    const x = (i / (count - 1)) * (width + 40) - 20 + ((i * 37) % 17);
    const h = height * (0.65 + ((i * 53) % 40) / 90);
    const y = baseY + Math.sin(i * 0.7) * 10;
    const w = h * 0.2;
    return `M${x} ${y - h}l${w * 0.6} ${h * 0.4}h${-w * 0.25}l${w * 0.65} ${h * 0.6}h${-w * 2}l${w * 0.65} ${-h * 0.6}h${-w * 0.25}z`;
  }).join("");
