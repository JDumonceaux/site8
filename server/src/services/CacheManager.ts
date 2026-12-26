import { Logger } from "../utils/logger.js";

/**
 * Configuration for cache management
 */
type CacheConfig = {
	/**
	Cache TTL in milliseconds
	*/
	cacheTTL: number;
	/**
	Whether caching is enabled
	*/
	enabled: boolean;
	/**
	Service name for logging
	*/
	serviceName: string;
};

/**
 * Manages caching for data services
 * Handles cache storage, TTL validation, and invalidation
 */
export class CacheManager<T> {
	private cache: T | null = null;
	private cacheTimestamp = 0;
	private readonly cacheTTL: number;
	private readonly enabled: boolean;
	private readonly serviceName: string;

	public constructor(config: CacheConfig) {
		this.enabled = config.enabled;
		this.cacheTTL = config.cacheTTL;
		this.serviceName = config.serviceName;
	}

	/**
	 * Gets cached data if available and not expired
	 * @returns Cached data or null if not available/expired
	 */
	public get(): T | null {
		if (!this.enabled) {
			return null;
		}

		const now = Date.now();
		if (this.cache && now - this.cacheTimestamp < this.cacheTTL) {
			Logger.debug(`${this.serviceName}: Returning cached data`);
			return this.cache;
		}

		return null;
	}

	/**
	 * Invalidates the cache, forcing next read from source
	 */
	public invalidate(): void {
		if (!this.enabled) {
			return;
		}

		this.cache = null;
		this.cacheTimestamp = 0;
		Logger.debug(`${this.serviceName}: Cache invalidated`);
	}

	/**
	 * Stores data in cache with current timestamp
	 * @param data - Data to cache
	 */
	public set(data: T): void {
		if (!this.enabled) {
			return;
		}

		this.cache = data;
		this.cacheTimestamp = Date.now();
	}
}
