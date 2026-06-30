import crestSrc from "@/assets/crest.png";

export function Crest({ className = "", size = 96 }: { className?: string; size?: number }) {
  return (
    <img
      src={crestSrc}
      alt="Charlton Pathetic crest"
      width={size}
      height={size}
      className={className}
      style={{ width: size, height: size }}
    />
  );
}
