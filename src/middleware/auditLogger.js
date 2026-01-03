const fs = require("fs");
const path = require("path");

module.exports = async (req, res, next) => {
    const originalSend = res.send;

    res.send = function (body) {
        if (res.statusCode === 429) {
            const log = {
                userId: req.user?.userId || "anonymous",
                ip: req.headers["x-forwarded-for"]?.split(",")[0] || req.socket.remoteAddress,
                endpoint: req.originalUrl,
                timestamp: new Date().toISOString(),
                reason: body?.error || "Rate limit exceeded",
            };
            fs.appendFileSync(
                path.join(__dirname, "../logs/rateLimit.log"),
                JSON.stringify(log) + "\n"
            );
        }

        return originalSend.apply(this, arguments);
    };

    next();
};
