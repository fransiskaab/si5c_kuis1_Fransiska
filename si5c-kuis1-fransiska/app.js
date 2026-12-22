require("dotenv").config();
const mongoose = require("mongoose");
const express = require("express");
const cors = require("cors");

const laundryRoutes = require("./routes/laundryRoutes");
const pelangganRoutes = require("./routes/pelangganRoutes");
const authRoutes = require("./routes/authRoutes");
const layananRoutes = require("./routes/layananRoutes");
const logger = require("./middlewares/logger");
const { notFound, errorHandler } = require("./middlewares/errorHandler");

const app = express();

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error("JWT_SECRET harus diatur di environment backend dan memiliki minimal 32 karakter");
}

// Dukung satu atau banyak origin (dipisahkan koma di env CORS_ORIGIN)
const allowedOrigins = (process.env.CORS_ORIGIN || "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim().replace(/\/$/, ""))
    .filter(Boolean);

app.use(cors({
    origin: (origin, callback) => {
        if (!origin) return callback(null, true);
        const normalized = origin.replace(/\/$/, "");
        if (allowedOrigins.includes("*") || allowedOrigins.includes(normalized)) {
            return callback(null, true);
        }
        return callback(new Error("Tidak diizinkan oleh CORS"));
    }
}));

app.use(express.json());
app.use(logger);

// Koneksi MongoDB aman untuk Vercel Serverless
let cachedConnection = null;
const connectDB = async () => {
    if (mongoose.connection.readyState === 1) return mongoose.connection;
    if (!cachedConnection) {
        cachedConnection = mongoose.connect(process.env.MONGODB_URI);
    }
    await cachedConnection;
    return mongoose.connection;
};

app.get("/", (req, res) => {
    res.json({ message: "API LaundryKu aktif" });
});

// Pastikan database terhubung sebelum memproses route API
app.use(async (req, res, next) => {
    try {
        await connectDB();
        next();
    } catch (error) {
        next(error);
    }
});

app.use("/laundry", laundryRoutes);
app.use("/pelanggan", pelangganRoutes);
app.use("/auth", authRoutes);
app.use("/layanan", layananRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 3000;

if (require.main === module) {
    connectDB()
        .then(() => {
            console.log("Berhasil terhubung ke MongoDB");
            app.listen(PORT, () => {
                console.log(`Server berjalan di http://localhost:${PORT}`);
            });
        })
        .catch((error) => {
            console.error("Gagal terhubung ke MongoDB:", error.message);
        });
}

module.exports = app;