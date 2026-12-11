const palette = [
  "#A6192E",
  "#155E63",
  "#8A5A2B",
  "#3B4A6B",
  "#5B4B8A",
  "#2F6B4F",
  "#8C3B5A",
  "#4A4A4A",
];

function pickColor(seed: string) {
  let sum = 0;
  for (let i = 0; i < seed.length; i += 1) sum += seed.charCodeAt(i);
  return palette[sum % palette.length];
}

export default function Avatar({
  name,
  src,
  size = 48,
}: {
  name: string;
  src?: string;
  size?: number;
}) {
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return (
      <img
        src={src}
        alt={name}
        width={size}
        height={size}
        className="shrink-0 rounded-full object-cover"
        style={{ width: size, height: size }}
      />
    );
  }

  return (
    <div
      className="flex shrink-0 items-center justify-center rounded-full font-medium text-white"
      style={{
        width: size,
        height: size,
        background: pickColor(name),
        fontSize: size * 0.4,
      }}
      aria-hidden
    >
      {name.slice(0, 1)}
    </div>
  );
}
