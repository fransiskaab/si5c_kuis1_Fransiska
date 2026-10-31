const express = require("express");
const router = express.Router();

const pelangganController = require("../controllers/pelangganController");

router.get("/", pelangganController.getAll);
router.post("/", pelangganController.create);

module.exports = router;