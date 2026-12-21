
const mongoose = require("mongoose");

const layananSchema = new mongoose.Schema({
    namaLayanan: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    hargaPerKg: {
        type: Number,
        required: true,
        min: 0
    }
}, {
    timestamps: true
});

const Layanan = mongoose.model("Layanan", layananSchema);

module.exports = Layanan;
