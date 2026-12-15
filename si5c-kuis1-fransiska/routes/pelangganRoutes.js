const express = require("express");
const router = express.Router();

const pelangganController = require("../controllers/pelangganController");
const { requireAuth } = require("../middlewares/requireAuth");

router.get("/", requireAuth, pelangganController.getAll);
router.post("/", requireAuth, pelangganController.create);

module.exports = router;