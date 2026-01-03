const redis = require("../config/redis");
const config = require("../config/endPointRateLimit");
const logAudit = require("../utils/auditLogger");

module.exports = async (req, res, next) => {
    const routeConfig = config[req.route?.path];
    if (!routeConfig) return next();

    const methodConfig = routeConfig[req.method];
    if (!methodConfig) return next();

    const { limit, window } = methodConfig;

    const identifier =
        req.user?.userId ||
        req.headers["x-forwarded-for"]?.split(",")[0] ||
        req.socket.remoteAddress;

    const key = `rate-limit:endpoint:${req.method}:${req.route.path}:${identifier}`;

    const current = await redis.incr(key);

    if (current === 1) {
        await redis.expire(key, window);
    }

    const ttl = await redis.ttl(key);

    res.set({
        "X-RateLimit-Limit": limit,
        "X-RateLimit-Remaining": Math.max(0, limit - current),
        "X-RateLimit-Reset": ttl,
    });

    if (current > limit) {
        await logAudit({
            req,
            reason: "ENDPOINT_RATE_LIMIT_EXCEEDED",
        });
        return res.status(429).json({
            error: "Rate limit exceeded",
            retryAfter: ttl,
        });
    }

    next();
};
