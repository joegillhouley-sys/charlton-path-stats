export const BADGE_FEEL = {
  idleSpeed: 0.22,
  burstInterval: 5,
  burstDuration: 0.8,
  burstTurns: 3,
  dragDecay: 0.8,
  maxSpeed: 90,
  superSpeed: 30,
  effectDuration: 3,
} as const;

export type BadgeMotion = {
  yaw: number;
  pitch: number;
  dragging: boolean;
  reducedMotion: boolean;
  visible: boolean;
  velocity: number;
  nextBurst: number;
  burstStart: number | null;
  burstProgress: number;
  effectUntil: number;
  effectArmed: boolean;
  resumeAt: number;
};

export function createBadgeMotion(): BadgeMotion {
  return { yaw: -0.12, pitch: 0.04, dragging: false, reducedMotion: false,
    visible: true, velocity: 0, nextBurst: 0, burstStart: null,
    burstProgress: 0, effectUntil: 0, effectArmed: true, resumeAt: 0 };
}

export function startBadgeDrag(state: BadgeMotion, now: number) {
  state.dragging = true;
  state.burstStart = null;
  state.nextBurst = now + BADGE_FEEL.burstInterval;
}

export function dragBadge(state: BadgeMotion, dx: number, dy: number, width: number, seconds: number, now: number) {
  if (width <= 0) return;
  const angle = dx * Math.PI * 2 / width;
  state.yaw += angle;
  state.pitch = Math.max(-0.85, Math.min(0.85, state.pitch + dy * Math.PI * 2 / width));
  if (state.reducedMotion) { state.velocity = 0; return; }
  if (Math.abs(angle) > 0.001) {
    const speed = angle / Math.max(0.008, seconds);
    const sameDirection = Math.sign(speed) === Math.sign(state.velocity);
    state.velocity = Math.max(-BADGE_FEEL.maxSpeed, Math.min(BADGE_FEEL.maxSpeed,
      speed * 0.65 + (sameDirection ? state.velocity * 0.75 : 0)));
    triggerBadgeEffect(state, now);
  }
}

export function finishBadgeDrag(state: BadgeMotion, now: number, cancelled = false) {
  state.dragging = false;
  if (cancelled) state.velocity = 0;
  state.resumeAt = now + 1.8;
  state.nextBurst = now + BADGE_FEEL.burstInterval;
}

function triggerBadgeEffect(state: BadgeMotion, now: number) {
  if (Math.abs(state.velocity) >= BADGE_FEEL.superSpeed && state.effectArmed) {
    state.effectUntil = now + BADGE_FEEL.effectDuration;
    state.effectArmed = false;
  }
}

/** Times are seconds; the burst integrates exactly three turns, independent of frame rate. */
export function stepBadge(state: BadgeMotion, dt: number, now: number) {
  if (state.reducedMotion || !state.visible) {
    state.velocity = 0;
    state.burstStart = null;
    state.effectUntil = 0;
    state.nextBurst = now + BADGE_FEEL.burstInterval;
    return;
  }
  if (state.nextBurst === 0) state.nextBurst = now + BADGE_FEEL.burstInterval;
  if (Math.abs(state.velocity) < BADGE_FEEL.superSpeed * 0.5 && now >= state.effectUntil) state.effectArmed = true;
  if (state.dragging) return;
  if (Math.abs(state.velocity) > 0.3) {
    const decay = Math.exp(-BADGE_FEEL.dragDecay * dt);
    state.yaw += state.velocity * (1 - decay) / BADGE_FEEL.dragDecay;
    state.velocity *= decay;
    triggerBadgeEffect(state, now);
    // Never interrupt a user's momentum with an automatic spin.
    state.nextBurst = now + BADGE_FEEL.burstInterval;
    return;
  }
  state.velocity = 0;
  if (state.burstStart === null && now >= state.nextBurst) {
    state.burstStart = now;
    state.burstProgress = 0;
    state.nextBurst = now + BADGE_FEEL.burstInterval;
  }
  if (state.burstStart !== null) {
    const progress = Math.min(1, Math.max(0, (now - state.burstStart) / BADGE_FEEL.burstDuration));
    const eased = progress * progress * (3 - 2 * progress);
    state.yaw += (eased - state.burstProgress) * Math.PI * 2 * BADGE_FEEL.burstTurns;
    state.burstProgress = eased;
    if (progress === 1) state.burstStart = null;
  } else if (now >= state.resumeAt) state.yaw += BADGE_FEEL.idleSpeed * dt;
}