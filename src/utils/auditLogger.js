const AuditLog = require("../models/auditLog");

module.exports = async function logAudit({
    req,
    reason,
}) {
    try {
        await AuditLog.create({
            userId: req.user?.userId,
            role: req.user?.role,
            tenantId: req.user?.tenantId,
            ip:
                req.headers["x-forwarded-for"]?.split(",")[0] ||
                req.socket.remoteAddress,
            endpoint: req.originalUrl,
            method: req.method,
            reason,
        });
    } catch (error) {
        console.error("Audit log failed:", error.message);
    }
};
