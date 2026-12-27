/** Yönləndirmə yalnız öz saytımızın daxilinə: "//evil.com" və "/\evil.com" qəbul edilmir. */
export const safePath = (p: unknown, fallback = '/kabinet') => (typeof p === 'string' && /^\/(?![/\\])[\w\-/?=&.]*$/.test(p) ? p : fallback)
