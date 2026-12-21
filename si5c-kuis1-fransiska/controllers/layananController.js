
const Layanan = require("../models/layananModel");

// Menampilkan semua layanan
const getAll = async (req, res, next) => {
    try {
        const data = await Layanan.find().sort({ namaLayanan: 1 });
        res.json(data);
    } catch (error) {
        next(error);
    }
};

// Menambahkan layanan
const create = async (req, res, next) => {
    try {
        const { namaLayanan, hargaPerKg } = req.body;

        if (!namaLayanan || hargaPerKg == null || Number(hargaPerKg) <= 0) {
            return res.status(400).json({
                message: "Nama layanan dan harga harus diisi dengan benar"
            });
        }

        const data = await Layanan.create({
            namaLayanan,
            hargaPerKg: Number(hargaPerKg)
        });

        res.status(201).json(data);
    } catch (error) {
        next(error);
    }
};

// Mengubah layanan dan harga
const update = async (req, res, next) => {
    try {
        const { namaLayanan, hargaPerKg } = req.body;

        if (!namaLayanan || hargaPerKg == null || Number(hargaPerKg) <= 0) {
            return res.status(400).json({
                message: "Nama layanan dan harga harus diisi dengan benar"
            });
        }

        const data = await Layanan.findByIdAndUpdate(
            req.params.id,
            {
                namaLayanan,
                hargaPerKg: Number(hargaPerKg)
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!data) {
            return res.status(404).json({
                message: "Layanan tidak ditemukan"
            });
        }

        res.json(data);
    } catch (error) {
        next(error);
    }
};

module.exports = { getAll, create, update };
