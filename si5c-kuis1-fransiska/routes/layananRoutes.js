
const express = require("express");
const router = express.Router();

const layananController = require("../controllers/layananController");
const { requireAuth, requireRole } = require("../middlewares/requireAuth");

router.get("/", requireAuth, layananController.getAll);
router.post("/", requireAuth, requireRole("admin"), layananController.create);
router.put("/:id", requireAuth, requireRole("admin"), layananController.update);

module.exports = router;
