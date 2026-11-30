/** Placeholder cover art: a deterministic gradient + title until real artwork is loaded. */
function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

export function Cover({ title, image, wide }: { title: string; image?: string; wide?: boolean }) {
  if (image) return <img className="cover-img" src={image} alt={title} draggable={false} />;
  const h = hash(title);
  const h1 = h % 360;
  const h2 = (h1 + 40 + ((h >> 8) % 80)) % 360;
  return (
    <div
      className={`cover-fallback ${wide ? 'wide' : ''}`}
      style={{ background: `linear-gradient(145deg, hsl(${h1} 65% 42%), hsl(${h2} 70% 18%))` }}
    >
      <span>{title}</span>
    </div>
  );
}
