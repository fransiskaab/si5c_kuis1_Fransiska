const express = require("express");
const router = express.Router();

const layananController = require("../controllers/layananController");
const { requireAuth, requireRole } = require("../middlewares/requireAuth");

router.get("/", requireAuth, layananController.getAll);
router.get("/:id", requireAuth, layananController.getById);
router.post("/", requireAuth, requireRole("admin"), layananController.create);
router.put("/:id", requireAuth, requireRole("admin"), layananController.update);
router.delete("/:id", requireAuth, requireRole("admin"), layananController.remove);

module.exports = router;