const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/userModel");

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const register = async (req, res, next) => {
    try {
        const email = typeof req.body.email === "string"
            ? req.body.email.trim().toLowerCase()
            : "";
        const password = req.body.password;

        if (!emailPattern.test(email) || email.length > 254) {
            return res.status(400).json({ message: "Format email tidak valid" });
        }

        if (typeof password !== "string" || password.length < 10 || password.length > 128) {
            return res.status(400).json({ message: "Password harus terdiri dari 10 sampai 128 karakter" });
        }

        const passwordHash = await bcrypt.hash(password, 12);
        const user = await User.create({ email, passwordHash, role: "pelanggan" });

        return res.status(201).json({
            message: "Akun berhasil dibuat. Silakan login.",
            user: {
                id: user._id,
                email: user.email,
                role: user.role
            }
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({ message: "Email sudah terdaftar" });
        }
        return next(error);
    }
};

const login = async (req, res, next) => {
    try {
        const email = typeof req.body.email === "string"
            ? req.body.email.trim().toLowerCase()
            : "";
        const password = req.body.password;

        if (!emailPattern.test(email) || typeof password !== "string") {
            return res.status(400).json({ message: "Email dan password wajib diisi dengan benar" });
        }

        const user = await User.findOne({ email }).select("+passwordHash");
        const passwordValid = user
            ? await bcrypt.compare(password, user.passwordHash)
            : false;

        if (!passwordValid) {
            return res.status(401).json({ message: "Email atau password salah" });
        }

        const token = jwt.sign(
            { sub: user._id.toString() },
            process.env.JWT_SECRET,
            { algorithm: "HS256", expiresIn: "1h" }
        );

        return res.json({
            token,
            user: {
                id: user._id,
                email: user.email,
                role: user.role
            }
        });
    } catch (error) {
        return next(error);
    }
};

module.exports = { register, login };
