import crestAsset from "@/assets/crest.png.asset.json";

export function Crest({ className = "", size = 96 }: { className?: string; size?: number }) {
  return (
    <img
      src={crestAsset.url}
      alt="Charlton Pathetic crest"
      width={size}
      height={size}
      className={className}
      style={{ width: size, height: size }}
    />
  );
}
