const mongoose = require("mongoose");
const Laundry = require("../models/laundryModel");
const Pelanggan = require("../models/pelangganModel");
const Layanan = require("../models/layananModel");

// Helper cari layanan berdasarkan layananId atau jenisLayanan
const findLayanan = async (layananId, jenisLayanan) => {
    if (layananId) {
        if (!mongoose.Types.ObjectId.isValid(layananId)) {
            return { error: "ID layanan tidak valid", status: 400 };
        }
        const layanan = await Layanan.findById(layananId);
        if (!layanan) {
            return { error: "Layanan tidak ditemukan", status: 404 };
        }
        return { layanan };
    }

    if (jenisLayanan) {
        const layanan = await Layanan.findOne({ namaLayanan: jenisLayanan });
        if (!layanan) {
            return { error: "Layanan tidak ditemukan", status: 404 };
        }
        return { layanan };
    }

    return { error: "Layanan wajib dipilih", status: 400 };
};

// Menampilkan semua data laundry
const getAll = async (req, res, next) => {
    try {
        const filter = {};

        if (req.query.namaPelanggan) {
            const pelanggan = await Pelanggan.find({
                namaPelanggan: {
                    $regex: req.query.namaPelanggan,
                    $options: "i"
                }
            }).select("_id");

            filter.pelanggan = {
                $in: pelanggan.map(item => item._id)
            };
        }

        if (req.query.jenisLayanan) {
            filter["layanan.jenisLayanan"] = req.query.jenisLayanan;
        }

        if (req.query.berat) {
            filter.berat = Number(req.query.berat);
        }

        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 2;
        const skip = (page - 1) * limit;

        const totalData = await Laundry.countDocuments(filter);

        const sortField = req.query.sortBy || "createdAt";
        const sortOrder = req.query.order === "desc" ? -1 : 1;

        const selectFields = req.query.fields
            ? req.query.fields.split(",").join(" ")
            : "";

        const data = await Laundry.find(filter)
            .populate("pelanggan")
            .select(selectFields)
            .sort({ [sortField]: sortOrder })
            .skip(skip)
            .limit(limit);

        res.json({
            halaman: page,
            jumlahData: totalData,
            totalHalaman: Math.ceil(totalData / limit),
            data: data
        });
    } catch (error) {
        next(error);
    }
};

// Menampilkan data laundry berdasarkan ID
const getById = async (req, res, next) => {
    try {
        const data = await Laundry.findById(req.params.id)
            .populate("pelanggan");

        if (!data) {
            return res.status(404).json({
                message: "Data laundry tidak ditemukan"
            });
        }

        res.json(data);
    } catch (error) {
        next(error);
    }
};

// Menambahkan data laundry dengan harga dari collection Layanan
const create = async (req, res, next) => {
    try {
        const { pelanggan, layananId, jenisLayanan, berat } = req.body;

        if (!pelanggan || (!layananId && !jenisLayanan) || berat == null) {
            return res.status(400).json({
                message: "Data laundry belum lengkap"
            });
        }

        if (!mongoose.Types.ObjectId.isValid(pelanggan)) {
            return res.status(400).json({
                message: "ID pelanggan tidak valid"
            });
        }

        const beratNumerik = Number(berat);
        if (!Number.isFinite(beratNumerik) || beratNumerik <= 0) {
            return res.status(400).json({
                message: "Berat harus lebih dari 0"
            });
        }

        const { layanan, error, status } = await findLayanan(layananId, jenisLayanan);
        if (error) {
            return res.status(status).json({ message: error });
        }

        const pelangganAda = await Pelanggan.exists({ _id: pelanggan });
        if (!pelangganAda) {
            return res.status(404).json({
                message: "Pelanggan tidak ditemukan"
            });
        }

        const data = await Laundry.create({
            pelanggan,
            layanan: {
                layananId: layanan._id,
                jenisLayanan: layanan.namaLayanan,
                hargaPerKg: layanan.hargaPerKg
            },
            berat: beratNumerik,
            totalHarga: Math.round(layanan.hargaPerKg * beratNumerik)
        });

        res.status(201).json(data);
    } catch (error) {
        next(error);
    }
};

// Mengubah data laundry dengan harga dari collection Layanan
const update = async (req, res, next) => {
    try {
        const { pelanggan, layananId, jenisLayanan, berat } = req.body;

        if (!pelanggan || (!layananId && !jenisLayanan) || berat == null) {
            return res.status(400).json({
                message: "Data laundry belum lengkap"
            });
        }

        if (!mongoose.Types.ObjectId.isValid(pelanggan)) {
            return res.status(400).json({
                message: "ID pelanggan tidak valid"
            });
        }

        const beratNumerik = Number(berat);
        if (!Number.isFinite(beratNumerik) || beratNumerik <= 0) {
            return res.status(400).json({
                message: "Berat harus lebih dari 0"
            });
        }

        const { layanan, error, status } = await findLayanan(layananId, jenisLayanan);
        if (error) {
            return res.status(status).json({ message: error });
        }

        const pelangganAda = await Pelanggan.exists({ _id: pelanggan });
        if (!pelangganAda) {
            return res.status(404).json({
                message: "Pelanggan tidak ditemukan"
            });
        }

        const data = await Laundry.findByIdAndUpdate(
            req.params.id,
            {
                pelanggan,
                layanan: {
                    layananId: layanan._id,
                    jenisLayanan: layanan.namaLayanan,
                    hargaPerKg: layanan.hargaPerKg
                },
                berat: beratNumerik,
                totalHarga: Math.round(layanan.hargaPerKg * beratNumerik)
            },
            {
                new: true,
                runValidators: true
            }
        ).populate("pelanggan");

        if (!data) {
            return res.status(404).json({
                message: "Data laundry tidak ditemukan"
            });
        }

        res.json(data);
    } catch (error) {
        next(error);
    }
};

// Menghapus data laundry
const remove = async (req, res, next) => {
    try {
        const data = await Laundry.findByIdAndDelete(req.params.id);

        if (!data) {
            return res.status(404).json({
                message: "Data laundry tidak ditemukan"
            });
        }

        res.json({
            message: "Data laundry berhasil dihapus",
            data: data
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getAll,
    getById,
    create,
    update,
    remove
};