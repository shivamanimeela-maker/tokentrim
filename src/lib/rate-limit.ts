export interface RateLimitDecision {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export interface RateLimiter {
  check: (key: string, now?: number) => RateLimitDecision;
  reset: () => void;
}

/**
 * In-memory sliding-window rate limiter per IP.
 * Suitable for single-instance / local dev and low-volume deployments.
 * For multi-region serverless scale, swap with Upstash Redis or a Postgres token bucket.
 */
export function createRateLimiter(options: {
  maxRequests: number;
  windowMs: number;
}): RateLimiter {
  const buckets = new Map<string, number[]>();

  return {
    check(key: string, now = Date.now()): RateLimitDecision {
      const cutoff = now - options.windowMs;
      const existing = (buckets.get(key) ?? []).filter((ts) => ts > cutoff);

      if (existing.length >= options.maxRequests) {
        const oldest = existing[0] ?? now;
        const retryAfterMs = Math.max(1000, oldest + options.windowMs - now);
        buckets.set(key, existing);
        return {
          allowed: false,
          remaining: 0,
          retryAfterSeconds: Math.ceil(retryAfterMs / 1000)
        };
      }

      existing.push(now);
      buckets.set(key, existing);
      return {
        allowed: true,
        remaining: Math.max(0, options.maxRequests - existing.length),
        retryAfterSeconds: 0
      };
    },
    reset() {
      buckets.clear();
    }
  };
}

export interface SpendGuardSnapshot {
  day: string;
  spentUsd: number;
  capUsd: number;
  remainingUsd: number;
  calls: number;
}

export interface DailySpendGuard {
  reserve: (estimatedUsd: number, now?: Date) => { allowed: boolean; snapshot: SpendGuardSnapshot };
  settle: (estimatedUsd: number, actualUsd: number, now?: Date) => SpendGuardSnapshot;
  release: (estimatedUsd: number, now?: Date) => SpendGuardSnapshot;
  getSnapshot: (now?: Date) => SpendGuardSnapshot;
  reset: () => void;
}

function utcDayKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/**
 * Hard daily USD spend cap guard with UTC midnight rollover.
 * Reserves worst-case cost before an upstream LLM call, then settles actual token cost.
 */
export function createDailySpendGuard(capUsd = 5): DailySpendGuard {
  let activeDay = utcDayKey(new Date());
  let spentUsd = 0;
  let calls = 0;

  function rollIfNeeded(now: Date) {
    const key = utcDayKey(now);
    if (key !== activeDay) {
      activeDay = key;
      spentUsd = 0;
      calls = 0;
    }
  }

  function snapshot(): SpendGuardSnapshot {
    const roundedSpent = Math.round(spentUsd * 1_000_000) / 1_000_000;
    return {
      day: activeDay,
      spentUsd: roundedSpent,
      capUsd,
      remainingUsd: Math.max(0, Math.round((capUsd - roundedSpent) * 1_000_000) / 1_000_000),
      calls
    };
  }

  return {
    reserve(estimatedUsd: number, now = new Date()) {
      rollIfNeeded(now);
      const safeEstimate = Math.max(0, estimatedUsd);
      if (spentUsd + safeEstimate > capUsd) {
        return { allowed: false, snapshot: snapshot() };
      }
      spentUsd += safeEstimate;
      calls += 1;
      return { allowed: true, snapshot: snapshot() };
    },
    settle(estimatedUsd: number, actualUsd: number, now = new Date()) {
      rollIfNeeded(now);
      spentUsd = Math.max(0, spentUsd - Math.max(0, estimatedUsd) + Math.max(0, actualUsd));
      return snapshot();
    },
    release(estimatedUsd: number, now = new Date()) {
      rollIfNeeded(now);
      spentUsd = Math.max(0, spentUsd - Math.max(0, estimatedUsd));
      calls = Math.max(0, calls - 1);
      return snapshot();
    },
    getSnapshot(now = new Date()) {
      rollIfNeeded(now);
      return snapshot();
    },
    reset() {
      activeDay = utcDayKey(new Date());
      spentUsd = 0;
      calls = 0;
    }
  };
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "unknown";
}
