import { describe, expect, it } from "vitest";
import { createBadgeMotion, dragBadge, finishBadgeDrag, startBadgeDrag, stepBadge, type BadgeMotion } from "./badge-motion";

const FRAME = 1 / 60;

/** Advance in real frame steps so leftover spin actually decays. */
function advance(state: BadgeMotion, from: number, seconds: number) {
  const frames = Math.round(seconds / FRAME);
  for (let frame = 1; frame <= frames; frame += 1) stepBadge(state, FRAME, from + frame * FRAME);
}

describe("badge spinning", () => {
  it("starts rapid spins every five seconds, even after the leftover spin", () => {
    const state = createBadgeMotion();
    const bursts: number[] = [];
    let previous = state.burstStart;
    const frames = Math.round(12 / FRAME);
    for (let frame = 1; frame <= frames; frame += 1) {
      const now = 1 + frame * FRAME;
      stepBadge(state, FRAME, now);
      if (previous === null && state.burstStart !== null) bursts.push(now);
      previous = state.burstStart;
    }
    expect(bursts).toHaveLength(2);
    expect(bursts[0]).toBeCloseTo(6, 1);
    expect(bursts[1] - bursts[0]).toBeCloseTo(5, 1);
  });
  it("completes exactly three fast turns in each burst", () => {
    const state = createBadgeMotion();
    stepBadge(state, 0, 1);
    stepBadge(state, 0, 6);
    const start = state.yaw;
    stepBadge(state, 0, 6.4);
    stepBadge(state, 0, 6.81);
    expect(state.yaw - start).toBeCloseTo(3 * 2 * Math.PI, 10);
  });
  it("leaves the badge gliding on after an automatic spin", () => {
    const state = createBadgeMotion();
    stepBadge(state, 0, 1);
    stepBadge(state, 0, 6);
    stepBadge(state, 0, 6.81);
    expect(state.burstStart).toBeNull();
    expect(state.velocity).toBeGreaterThan(10);
    const yaw = state.yaw;
    advance(state, 6.81, 1.6);
    // Roughly three quarters of an extra turn, then it settles back to idle drift.
    expect(state.yaw - yaw).toBeGreaterThan(4);
    expect(state.velocity).toBeLessThan(0.31);
    expect(state.effectUntil).toBe(0);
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
