const Pelanggan = require("../models/pelangganModel");

// Menampilkan semua pelanggan
const getAll = async (req, res, next) => {
    try {
        const data = await Pelanggan.find();
        res.json(data);
    } catch (error) {
        next(error);
    }
};

// Menambahkan pelanggan
const create = async (req, res, next) => {
    try {
        const { namaPelanggan, nomorTelepon, alamat } = req.body;

        if (!namaPelanggan || !nomorTelepon || !alamat) {
            return res.status(400).json({
                message: "Data pelanggan belum lengkap"
            });
        }

        const data = await Pelanggan.create({
            namaPelanggan,
            nomorTelepon,
            alamat
        });

        res.status(201).json(data);
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getAll,
    create
};