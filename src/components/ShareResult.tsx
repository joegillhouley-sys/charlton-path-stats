import { useState } from "react";
import { Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import crestAsset from "@/assets/crest.png.asset.json";
import { formatMatchDate } from "@/lib/match-date";
import type { MatchReportData } from "@/lib/match-report";

const W = 1080;
const H = 1920;
const DISPLAY = '"Anton", Impact, "Arial Black", sans-serif';

function fit(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, size: number, family: string) {
  let s = size;
  ctx.font = `${s}px ${family}`;
  while (ctx.measureText(text).width > maxWidth && s > 28) { s -= 4; ctx.font = `${s}px ${family}`; }
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

async function renderCard(report: MatchReportData): Promise<Blob | null> {
  try { await document.fonts.load(`80px ${DISPLAY}`); } catch { /* fall back to system font */ }
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, "#d3301f");
  bg.addColorStop(1, "#6e100c");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "rgba(255,255,255,0.07)";
  ctx.beginPath(); ctx.arc(960, 220, 360, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.05)";
  ctx.beginPath(); ctx.arc(80, 1700, 420, 0, Math.PI * 2); ctx.fill();

  ctx.textAlign = "center";
  ctx.fillStyle = "#ffffff";

  const crest = await loadImage(crestAsset.url);
  if (crest) ctx.drawImage(crest, W / 2 - 230, 200, 460, 460);

  const result = report.ourScore > report.theirScore ? "WIN" : report.ourScore < report.theirScore ? "DEFEAT" : "DRAW";
  ctx.globalAlpha = 0.8;
  ctx.font = `bold 40px ${"Inter, system-ui, sans-serif"}`;
  ctx.fillText("F U L L   T I M E", W / 2, 800);
  ctx.globalAlpha = 1;

  ctx.font = `400px ${DISPLAY}`;
  ctx.fillText(`${report.ourScore} – ${report.theirScore}`, W / 2, 1130);

  ctx.font = `bold 56px ${DISPLAY}`;
  ctx.globalAlpha = 0.9;
  ctx.fillText(result, W / 2, 1230);
  ctx.globalAlpha = 1;

  fit(ctx, "CHARLTON PATHETIC", 900, 90, DISPLAY);
  ctx.fillText("CHARLTON PATHETIC", W / 2, 1390);
  ctx.globalAlpha = 0.7;
  ctx.font = `bold 40px Inter, system-ui, sans-serif`;
  ctx.fillText("V S", W / 2, 1460);
  ctx.globalAlpha = 1;
  const opponent = report.opponent.toUpperCase();
  fit(ctx, opponent, 900, 90, DISPLAY);
  ctx.fillText(opponent, W / 2, 1560);

  ctx.globalAlpha = 0.8;
  ctx.font = `bold 36px Inter, system-ui, sans-serif`;
  ctx.fillText(formatMatchDate(report.date).toUpperCase(), W / 2, 1700);
  ctx.globalAlpha = 0.6;
  ctx.font = `32px Inter, system-ui, sans-serif`;
  ctx.fillText(window.location.host, W / 2, 1810);
  ctx.globalAlpha = 1;

  return new Promise((resolve) => canvas.toBlob((blob) => resolve(blob), "image/png"));
}

export function ShareResult({ report }: { report: MatchReportData }) {
  const [busy, setBusy] = useState(false);

  const share = async () => {
    setBusy(true);
    try {
      const blob = await renderCard(report);
      if (!blob) return;
      const file = new File([blob], "charlton-pathetic-result.png", { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ files: [file], title: `Charlton Pathetic ${report.ourScore}–${report.theirScore} ${report.opponent}` });
        } catch { /* cancelled */ }
        return;
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = file.name;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Button type="button" variant="outline" size="sm" disabled={busy} onClick={share} className="gap-2">
      <Share2 aria-hidden className="size-4" />
      {busy ? "Making image…" : "Share result"}
    </Button>
  );
}
