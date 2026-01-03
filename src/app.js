const express = require("express");
const authRoutes = require("./routes/authRoute");
const reportRoutes = require("./routes/reportRoute");
require("./config/redis"); // initialize Redis
const connectMongo = require("./config/mongodb")
const cors = require("cors");

const app = express();

app.use(cors({
    origin: "*", // allow all origins (OK for local testing)
    methods: ["GET", "POST"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));


// Connect MongoDB
connectMongo();

app.use(express.json());

// Routes
app.use("/auth", authRoutes);       // login with endpoint limiter
app.use("/api", reportRoutes);      // reports route with user limiter

// Health check
app.get("/health", (req, res) => {
    res.status(200).json({ status: "OK" });
});

module.exports = app;
