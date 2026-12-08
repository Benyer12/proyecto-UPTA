if (typeof window !== 'undefined') {
  throw new Error('Seguridad: lib/rate-limit.ts es exclusivo del servidor.');
}

interface RateBucket {
  timestamps: number[];
  blockedUntil: number;
}

const WINDOW_MS = 15 * 60 * 1000;
const BLOCK_MS = 15 * 60 * 1000;
const MAX_BUCKETS = 5000;
const MAX_LOGIN_USER_FAILURES = 5;
const MAX_LOGIN_IP_ATTEMPTS = 20;
const MAX_REGISTER_IP_ATTEMPTS = 5;

const globalForRateLimit = globalThis as unknown as {
  __universoRateLimitStore?: Map<string, RateBucket>;
};

const buckets =
  globalForRateLimit.__universoRateLimitStore ?? new Map<string, RateBucket>();

globalForRateLimit.__universoRateLimitStore = buckets;

export function getClientIp(req: Request): string {
  const xff = req.headers.get('x-forwarded-for');
  if (xff) {
    const first = xff.split(',')[0]?.trim();
    if (first) return first.slice(0, 64);
  }
  const realIp = req.headers.get('x-real-ip')?.trim();
  if (realIp) return realIp.slice(0, 64);
  return 'local';
}

function pruneBuckets(now: number): void {
  if (buckets.size < MAX_BUCKETS) return;
  for (const [key, bucket] of buckets.entries()) {
    const recent = bucket.timestamps.filter((t) => now - t < WINDOW_MS);
    if (recent.length === 0 && bucket.blockedUntil <= now) {
      buckets.delete(key);
    }
    if (buckets.size < MAX_BUCKETS * 0.8) break;
  }
}

function getActiveBucket(key: string, now: number): RateBucket {
  const existing = buckets.get(key);
  if (!existing) {
    const fresh: RateBucket = { timestamps: [], blockedUntil: 0 };
    buckets.set(key, fresh);
    return fresh;
  }
  existing.timestamps = existing.timestamps.filter((t) => now - t < WINDOW_MS);
  if (existing.blockedUntil <= now) {
    existing.blockedUntil = 0;
  }
  return existing;
}

export function checkLoginRateLimit(
  ip: string,
  username: string,
): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  pruneBuckets(now);

  const userKey = `login:user:${ip}:${username.trim().toLowerCase()}`;
  const ipKey = `login:ip:${ip}`;

  const userBucket = getActiveBucket(userKey, now);
  const ipBucket = getActiveBucket(ipKey, now);

  if (userBucket.blockedUntil > now) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((userBucket.blockedUntil - now) / 1000)),
    };
  }
  if (ipBucket.blockedUntil > now) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((ipBucket.blockedUntil - now) / 1000)),
    };
  }

  if (ipBucket.timestamps.length >= MAX_LOGIN_IP_ATTEMPTS) {
    ipBucket.blockedUntil = now + BLOCK_MS;
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil(BLOCK_MS / 1000),
    };
  }

  if (userBucket.timestamps.length >= MAX_LOGIN_USER_FAILURES) {
    userBucket.blockedUntil = now + BLOCK_MS;
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil(BLOCK_MS / 1000),
    };
  }

  return { allowed: true, retryAfterSeconds: 0 };
}

export function recordLoginFailure(ip: string, username: string): void {
  const now = Date.now();
  pruneBuckets(now);

  const userKey = `login:user:${ip}:${username.trim().toLowerCase()}`;
  const ipKey = `login:ip:${ip}`;

  const userBucket = getActiveBucket(userKey, now);
  userBucket.timestamps.push(now);
  if (userBucket.timestamps.length >= MAX_LOGIN_USER_FAILURES) {
    userBucket.blockedUntil = now + BLOCK_MS;
  }

  const ipBucket = getActiveBucket(ipKey, now);
  ipBucket.timestamps.push(now);
  if (ipBucket.timestamps.length >= MAX_LOGIN_IP_ATTEMPTS) {
    ipBucket.blockedUntil = now + BLOCK_MS;
  }
}

export function resetLoginFailures(ip: string, username: string): void {
  const userKey = `login:user:${ip}:${username.trim().toLowerCase()}`;
  buckets.delete(userKey);
}

export function consumeRegisterRateLimit(ip: string): {
  allowed: boolean;
  retryAfterSeconds: number;
} {
  const now = Date.now();
  pruneBuckets(now);

  const ipKey = `register:ip:${ip}`;
  const bucket = getActiveBucket(ipKey, now);

  if (bucket.blockedUntil > now) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((bucket.blockedUntil - now) / 1000)),
    };
  }

  if (bucket.timestamps.length >= MAX_REGISTER_IP_ATTEMPTS) {
    bucket.blockedUntil = now + BLOCK_MS;
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil(BLOCK_MS / 1000),
    };
  }

  bucket.timestamps.push(now);
  return { allowed: true, retryAfterSeconds: 0 };
}
