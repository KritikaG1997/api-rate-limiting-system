const redisClient = require("../config/redis");
const {
    FREE_USER_LIMIT,
    PAID_USER_LIMIT,
    WINDOW_IN_SECONDS,
} = require("../config/rateLimit.config");
const logAudit = require("../utils/auditLogger");

module.exports = async (req, res, next) => {
    // If user not authenticated, skip
    if (!req.user) return next();
    console.log("coming into it. ");

    const { userId, role } = req.user;

    // 🔒 Blocked user check (TOP of middleware)
    const blockKey = `block:user:${userId}`;
    const isBlocked = await redisClient.exists(blockKey);
    console.log("userId. ", userId, "role. ", role, "isBlocked. ", isBlocked);

    if (isBlocked) {
        const ttl = await redisClient.ttl(blockKey);
        console.log(`User ${userId} blocked, TTL: ${ttl}s`);
        return res.status(403).json({
            error: "User temporarily blocked due to excessive requests",
            retryAfter: ttl,
        });
    }

    // Admin → unlimited
    if (role === "admin") {
        return next();
    }

    const limit =
        role === "paid" ? PAID_USER_LIMIT : FREE_USER_LIMIT;

    // const key = `rate-limit:user:${userId}:${role}`;
    const key = `rate-limit:user:${userId}`;


    try {
        const current = await redisClient.incr(key);

        if (current === 1) {
            await redisClient.expire(key, WINDOW_IN_SECONDS);
        }

        const ttl = await redisClient.ttl(key);

        res.set({
            "X-RateLimit-Limit": limit,
            "X-RateLimit-Remaining": Math.max(0, limit - current),
            "X-RateLimit-Reset": ttl,
        });

        if (current > limit) {
            await logAudit({
                req,
                reason: "USER_RATE_LIMIT_EXCEEDED",
            });
            // Increase violation count
            const violations = await redisClient.incr(`violations:user:${userId}`);
            console.log("violations. ", violations);

            if (violations === 1) {
                redisClient.expire(`violations:user:${userId}`, 3600); // 1 hr window
            }
            let blockTime = 0;
            if (violations === 3) blockTime = 5 * 60;      // seconds
            else if (violations >= 5) blockTime = 15 * 60; // seconds

            if (blockTime > 0) {
                await redisClient.set(
                    `block:user:${userId}`,
                    "1",
                    "EX",
                    blockTime
                );
                console.log(`User ${userId} BLOCKED for ${blockTime}s`);
            }

            return res.status(429).json({
                error: "Rate limit exceeded",
                retryAfter: blockTime / 1000 || 60,
            });
        }

        next();
    } catch (err) {
        console.error("User Rate Limit Error:", err);
        next();
    }
};
