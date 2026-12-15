import { describe, expect, it } from "vitest";
import { createBadgeMotion, dragBadge, finishBadgeDrag, startBadgeDrag, stepBadge, type BadgeMotion } from "./badge-motion";

const FRAME = 1 / 60;

/** Advance in real frame steps so leftover spin actually decays. */
function advance(state: BadgeMotion, from: number, seconds: number) {
  const frames = Math.round(seconds / FRAME);
  for (let frame = 1; frame <= frames; frame += 1) stepBadge(state, FRAME, from + frame * FRAME);
}

describe("badge spinning", () => {
  it("spins steadily with no quick bursts", () => {
    const state = createBadgeMotion();
    const yaw = state.yaw;
    advance(state, 1, 12);
    expect(state.yaw - yaw).toBeCloseTo((2 * Math.PI / 120) * 12, 5);
    expect(state.burstStart).toBeNull();
  });
  it("builds speed with repeated flicks and keeps spinning after release", () => {
    const state = createBadgeMotion();
    startBadgeDrag(state, 1);
    dragBadge(state, 60, 0, 380, 0.02, 1.02);
    const first = state.velocity;
    dragBadge(state, 60, 0, 380, 0.02, 1.04);
    expect(state.velocity).toBeGreaterThan(first);
    finishBadgeDrag(state, 1.04);
    const yaw = state.yaw;
    stepBadge(state, 0.05, 1.09);
    expect(state.yaw).toBeGreaterThan(yaw);
    expect(state.velocity).toBeGreaterThan(30);
  });
  it("keeps the super-fast effect active for exactly three seconds without extending it", () => {
    const state = createBadgeMotion();
    startBadgeDrag(state, 1);
    dragBadge(state, 150, 0, 380, 0.02, 1);
    expect(state.effectUntil).toBe(4);
    dragBadge(state, 150, 0, 380, 0.02, 2);
    expect(state.effectUntil).toBe(4);
    expect(state.effectUntil > 3.99).toBe(true);
    expect(state.effectUntil > 4).toBe(false);
  });
  it("supports reverse flicks and respects reduced motion", () => {
    const state = createBadgeMotion();
    dragBadge(state, -100, 0, 380, 0.02, 1);
    expect(state.velocity).toBeLessThan(0);
    state.reducedMotion = true;
    const yaw = state.yaw;
    stepBadge(state, 0.05, 20);
    expect(state.yaw).toBe(yaw);
    expect(state.effectUntil).toBe(0);
  });
});
