const mongoose = require("mongoose");

const pelangganSchema = new mongoose.Schema({
    namaPelanggan: {
        type: String,
        required: true
    },
    nomorTelepon: {
        type: String,
        required: true
    },
    alamat: {
        type: String,
        required: true
    }
}, {
    timestamps: true
});

const Pelanggan = mongoose.model("Pelanggan", pelangganSchema);

module.exports = Pelanggan;