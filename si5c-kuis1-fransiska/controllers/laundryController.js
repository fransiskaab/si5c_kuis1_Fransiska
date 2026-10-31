const Laundry = require("../models/laundryModel");
const Pelanggan = require("../models/pelangganModel");

// Menampilkan semua data laundry dengan filtering, pagination, sorting, dan projection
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

// Menambahkan data laundry
const create = async (req, res, next) => {
    try {
        const {
            pelanggan,
            jenisLayanan,
            hargaPerKg,
            berat
        } = req.body;

        if (!pelanggan || !jenisLayanan || hargaPerKg == null || berat == null) {
            return res.status(400).json({
                message: "Data laundry belum lengkap"
            });
        }

        const data = await Laundry.create({
            pelanggan,
            layanan: {
                jenisLayanan,
                hargaPerKg
            },
            berat,
            totalHarga: hargaPerKg * berat
        });

        res.status(201).json(data);
    } catch (error) {
        next(error);
    }
};

// Mengubah data laundry
const update = async (req, res, next) => {
    try {
        const {
            pelanggan,
            jenisLayanan,
            hargaPerKg,
            berat
        } = req.body;

        if (!pelanggan || !jenisLayanan || hargaPerKg == null || berat == null) {
            return res.status(400).json({
                message: "Data laundry belum lengkap"
            });
        }

        const data = await Laundry.findByIdAndUpdate(
            req.params.id,
            {
                pelanggan,
                layanan: {
                    jenisLayanan,
                    hargaPerKg
                },
                berat,
                totalHarga: hargaPerKg * berat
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