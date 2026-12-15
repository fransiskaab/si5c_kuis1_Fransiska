require("dotenv").config();
const readline = require("node:readline/promises");
const mongoose = require("mongoose");
const User = require("../models/userModel");

const run = async () => {
    const terminal = readline.createInterface({
        input: process.stdin,
        output: process.stdout
    });

    try {
        const email = (await terminal.question("Email akun yang akan dijadikan admin: "))
            .trim()
            .toLowerCase();
        terminal.close();

        if (!email) {
            throw new Error("Email tidak boleh kosong");
        }
        if (!process.env.MONGODB_URI) {
            throw new Error("MONGODB_URI belum diatur pada environment backend");
        }

        await mongoose.connect(process.env.MONGODB_URI);
        const user = await User.findOneAndUpdate(
            { email },
            { role: "admin" },
            { new: true, runValidators: true }
        );

        if (!user) {
            throw new Error("Akun tidak ditemukan. Daftarkan akun biasa terlebih dahulu.");
        }

        console.log("Role akun berhasil diubah menjadi admin.");
    } catch (error) {
        console.error(`Gagal mempromosikan akun: ${error.message}`);
        process.exitCode = 1;
    } finally {
        terminal.close();
        await mongoose.disconnect();
    }
};

run();
