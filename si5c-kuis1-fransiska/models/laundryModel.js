const mongoose = require("mongoose");

// Schema untuk Embedding informasi layanan + referensi ObjectId ke collection Layanan
const layananSchema = new mongoose.Schema({
    layananId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Layanan"
    },
    jenisLayanan: {
        type: String,
        required: true
    },
    hargaPerKg: {
        type: Number,
        required: true
    }
});

// Schema utama Laundry
const laundrySchema = new mongoose.Schema({
    pelanggan: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Pelanggan",
        required: true
    },

    layanan: {
        type: layananSchema,
        required: true
    },

    berat: {
        type: Number,
        required: true
    },

    totalHarga: {
        type: Number,
        required: true
    }
}, {
    timestamps: true
});

const Laundry = mongoose.model("Laundry", laundrySchema);

module.exports = Laundry;