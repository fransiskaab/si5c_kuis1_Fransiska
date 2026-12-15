const jwt = require("jsonwebtoken");
const User = require("../models/userModel");

const requireAuth = async (req, res, next) => {
    const authorization = req.headers.authorization || "";
    const [scheme, token] = authorization.split(" ");

    if (scheme !== "Bearer" || !token) {
        return res.status(401).json({ message: "Token autentikasi diperlukan" });
    }

    try {
        const payload = jwt.verify(token, process.env.JWT_SECRET, {
            algorithms: ["HS256"]
        });

        if (!payload.sub) {
            return res.status(401).json({ message: "Token tidak valid" });
        }

        const user = await User.findById(payload.sub).select("_id email role");
        if (!user) {
            return res.status(401).json({ message: "Akun tidak ditemukan atau token sudah tidak berlaku" });
        }

        req.user = {
            id: user._id.toString(),
            email: user.email,
            role: user.role
        };
        return next();
    } catch (error) {
        if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
            return res.status(401).json({ message: "Token tidak valid atau sudah kedaluwarsa" });
        }
        return next(error);
    }
};

const requireRole = (...roles) => (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
        return res.status(403).json({ message: "Akses hanya tersedia untuk admin" });
    }
    return next();
};

module.exports = { requireAuth, requireRole };
