const mongoose = require("mongoose");

const auditLogSchema = new mongoose.Schema(
    {
        userId: { type: String },
        ip: { type: String },
        endpoint: { type: String, required: true },
        method: { type: String, required: true },
        reason: { type: String, required: true },
        role: { type: String },
        tenantId: { type: String },
    },
    {
        timestamps: true, // createdAt & updatedAt
    }
);

module.exports = mongoose.model("AuditLog", auditLogSchema);
