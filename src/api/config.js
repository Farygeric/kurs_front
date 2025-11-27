export const API_BASE = 'http://apibuba.rairaku.fun/';
export const CACHE_TTL_MS = 300_000;

export const delay = (ms = 50) => new Promise(resolve => setTimeout(resolve, ms));