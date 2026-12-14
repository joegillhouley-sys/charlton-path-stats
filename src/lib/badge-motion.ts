export const BADGE_FEEL = {
  idleSpeed: (2 * Math.PI) / 120, // one spin every 120 seconds
  burstInterval: Infinity, // quick bursts are switched off
  burstDuration: 0.8,
  burstTurns: 3,
  // Share of the burst's peak speed handed back as momentum when it ends.
  burstCoast: 0.4,
  // The leftover spin settles faster than a flick's momentum.
  coastDecay: 2.6,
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
  autoCoast: boolean;
};

export function createBadgeMotion(): BadgeMotion {
  return { yaw: -0.12, pitch: 0.04, dragging: false, reducedMotion: false,
    visible: true, velocity: 0, nextBurst: 0, burstStart: null,
    burstProgress: 0, effectUntil: 0, effectArmed: true, resumeAt: 0, autoCoast: false };
}

export function startBadgeDrag(state: BadgeMotion, now: number) {
  state.dragging = true;
  state.burstStart = null;
  // From here the spin belongs to the user, not to the automatic burst.
  state.autoCoast = false;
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

/** Speed left over when an automatic spin ends. The burst's smoothstep curve peaks at
 * 1.5x its average rate, so this stays well below the super-speed effect bar. */
function badgeBurstCoast() {
  const peak = BADGE_FEEL.burstTurns * Math.PI * 2 / BADGE_FEEL.burstDuration * 1.5;
  return peak * BADGE_FEEL.burstCoast;
}

/** Times are seconds; the burst integrates exactly three turns, independent of frame rate. */
export function stepBadge(state: BadgeMotion, dt: number, now: number) {
  if (state.reducedMotion || !state.visible) {
    state.velocity = 0;
    state.burstStart = null;
    state.autoCoast = false;
    state.effectUntil = 0;
    state.nextBurst = now + BADGE_FEEL.burstInterval;
    return;
  }
  if (state.nextBurst === 0) state.nextBurst = now + BADGE_FEEL.burstInterval;
  if (Math.abs(state.velocity) < BADGE_FEEL.superSpeed * 0.5 && now >= state.effectUntil) state.effectArmed = true;
  if (state.dragging) return;
  if (Math.abs(state.velocity) > 0.3) {
    const rate = state.autoCoast ? BADGE_FEEL.coastDecay : BADGE_FEEL.dragDecay;
    const decay = Math.exp(-rate * dt);
    state.yaw += state.velocity * (1 - decay) / rate;
    state.velocity *= decay;
    triggerBadgeEffect(state, now);
    // Never interrupt a user's momentum with an automatic spin. A spin the badge
    // started itself still keeps the five-second rhythm.
    if (!state.autoCoast) state.nextBurst = now + BADGE_FEEL.burstInterval;
    return;
  }
  state.velocity = 0;
  state.autoCoast = false;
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
    if (progress === 1) {
      state.burstStart = null;
      state.velocity = badgeBurstCoast();
      state.autoCoast = true;
    }
  } else if (now >= state.resumeAt) state.yaw += BADGE_FEEL.idleSpeed * dt;
}
