import NodeCache from 'node-cache';

const cache = new NodeCache({ stdTTL: 30 });

export function cacheMiddleware(key) {
  return (req, res, next) => {
    const cacheKey = key + JSON.stringify(req.query);
    const cached = cache.get(cacheKey);
    if (cached !== undefined) {
      return res.json(cached);
    }
    const originalJson = res.json.bind(res);
    res.json = (data) => {
      cache.set(cacheKey, data);
      return originalJson(data);
    };
    next();
  };
}

export function invalidateCache(key) {
  const keys = cache.keys().filter((k) => k.startsWith(key));
  cache.del(keys);
}
