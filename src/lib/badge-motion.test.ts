import { describe, expect, it } from "vitest";
import { createBadgeMotion, dragBadge, finishBadgeDrag, startBadgeDrag, stepBadge } from "./badge-motion";

describe("badge spinning", () => {
  it("starts rapid spins every five seconds", () => {
    const state = createBadgeMotion();
    stepBadge(state, 0, 1);
    stepBadge(state, 0, 5.99);
    expect(state.burstStart).toBeNull();
    stepBadge(state, 0, 6);
    expect(state.burstStart).toBe(6);
    stepBadge(state, 0, 6.8);
    stepBadge(state, 0, 10.99);
    expect(state.burstStart).toBeNull();
    stepBadge(state, 0, 11);
    expect(state.burstStart).toBe(11);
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