const express = require("express");
const jwt = require("jsonwebtoken");
const router = express.Router();
const endPointRateLimit = require("../middleware/endPointMiddleware");

router.post("/login", endPointRateLimit, (req, res) => {
    const { userId, role, tenantId } = req.body;

    if (!userId || !role) {
        return res.status(400).json({ error: "userId and role required to login" });
    }

    const token = jwt.sign(
        { userId, role, tenantId },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN }
    );
    console.log("Token got generated. ");

    res.json({ token });
});

module.exports = router;
