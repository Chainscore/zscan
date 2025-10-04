// Simple in-memory cache for RPC responses
interface CacheEntry<T> {
  data: T;
  timestamp: number;
}

class RPCCache {
  private cache = new Map<string, CacheEntry<any>>();
  private defaultTTL = 30000; // 30 seconds default

  get<T>(key: string, ttl: number = this.defaultTTL): T | null {
    const entry = this.cache.get(key);
    if (!entry) return null;

    const age = Date.now() - entry.timestamp;
    if (age > ttl) {
      this.cache.delete(key);
      return null;
    }

    return entry.data as T;
  }

  set<T>(key: string, data: T): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
    });
  }

  clear(): void {
    this.cache.clear();
  }

  // Clean up old entries
  cleanup(maxAge: number = 60000): void {
    const now = Date.now();
    for (const [key, entry] of this.cache.entries()) {
      if (now - entry.timestamp > maxAge) {
        this.cache.delete(key);
      }
    }
  }
}

export const rpcCache = new RPCCache();

// Clean up cache every 2 minutes
if (typeof setInterval !== 'undefined') {
  setInterval(() => rpcCache.cleanup(), 120000);
}
