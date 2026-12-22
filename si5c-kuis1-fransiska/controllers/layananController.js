const mongoose = require("mongoose");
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

// Menampilkan detail layanan berdasarkan ID
const getById = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ message: "ID layanan tidak valid" });
        }

        const data = await Layanan.findById(req.params.id);

        if (!data) {
            return res.status(404).json({ message: "Layanan tidak ditemukan" });
        }

        res.json(data);
    } catch (error) {
        next(error);
    }
};

// Menambahkan layanan
const create = async (req, res, next) => {
    try {
        const { namaLayanan, hargaPerKg } = req.body;

        if (!namaLayanan || !namaLayanan.trim() || hargaPerKg == null || Number(hargaPerKg) <= 0) {
            return res.status(400).json({
                message: "Nama layanan dan harga harus diisi dengan benar"
            });
        }

        const data = await Layanan.create({
            namaLayanan: namaLayanan.trim(),
            hargaPerKg: Number(hargaPerKg)
        });

        res.status(201).json(data);
    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({ message: "Nama layanan sudah ada" });
        }
        next(error);
    }
};

// Mengubah layanan dan harga
const update = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ message: "ID layanan tidak valid" });
        }

        const { namaLayanan, hargaPerKg } = req.body;

        if (!namaLayanan || !namaLayanan.trim() || hargaPerKg == null || Number(hargaPerKg) <= 0) {
            return res.status(400).json({
                message: "Nama layanan dan harga harus diisi dengan benar"
            });
        }

        const data = await Layanan.findByIdAndUpdate(
            req.params.id,
            {
                namaLayanan: namaLayanan.trim(),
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
        if (error.code === 11000) {
            return res.status(400).json({ message: "Nama layanan sudah ada" });
        }
        next(error);
    }
};

// Menghapus layanan
const remove = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ message: "ID layanan tidak valid" });
        }

        const data = await Layanan.findByIdAndDelete(req.params.id);

        if (!data) {
            return res.status(404).json({
                message: "Layanan tidak ditemukan"
            });
        }

        res.json({
            message: "Layanan berhasil dihapus",
            data
        });
    } catch (error) {
        next(error);
    }
};

module.exports = { getAll, getById, create, update, remove };