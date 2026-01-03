const mongoose = require("mongoose");
const { mongoUrl } = require("./env");

const connectMongo = async () => {
    try {
        await mongoose.connect(mongoUrl);
        console.log("✅ MongoDB connected");
    } catch (error) {
        console.error("❌ MongoDB connection failed:", error);
        process.exit(1);
    }
};

module.exports = connectMongo;
