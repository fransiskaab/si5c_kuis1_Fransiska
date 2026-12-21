require("dotenv").config();
const mongoose = require("mongoose");

const express = require("express");
const cors = require("cors");

const laundryRoutes = require("./routes/laundryRoutes");
const pelangganRoutes = require("./routes/pelangganRoutes");
const authRoutes = require("./routes/authRoutes");
const layananRoutes = require("./routes/layananRoutes");
const logger = require("./middlewares/logger");
const {
    notFound,
    errorHandler
} = require("./middlewares/errorHandler");

const app = express();

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error("JWT_SECRET harus diatur di environment backend dan memiliki minimal 32 karakter");
}

app.use(cors({
    origin: process.env.CORS_ORIGIN || "http://localhost:5173"
}));
app.use(express.json());
app.use(logger);

app.use("/laundry", laundryRoutes);
app.use("/pelanggan", pelangganRoutes);
app.use("/auth", authRoutes);
app.use("/layanan", layananRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 3000;

mongoose.connect(process.env.MONGODB_URI)
    .then(() => {
        console.log("Berhasil terhubung ke MongoDB");

        app.listen(PORT, () => {
            console.log(`Server berjalan di http://localhost:${PORT}`);
        });
    })
    .catch((error) => {
        console.error("Gagal terhubung ke MongoDB:", error.message);
    });