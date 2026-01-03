const express = require("express");
const authMiddleware = require("../middleware/authMiddleware");
const userRateLimit = require("../middleware/userRateLimit");
const endPointMiddleware = require("../middleware/endPointMiddleware");
// const tempBlock = require("../middleware/temporeryBlock");
const auditLogger = require("../middleware/auditLogger");

const router = express.Router();

router.get("/reports",
    authMiddleware,
    userRateLimit,
    endPointMiddleware,
    auditLogger,
    (req, res) => {
        res.json({
            message: "Protected data accessed",
            user: req.user
        });
    });

module.exports = router;
