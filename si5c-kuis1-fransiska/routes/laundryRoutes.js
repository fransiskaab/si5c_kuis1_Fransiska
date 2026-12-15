const express = require("express");
const router = express.Router();

const laundryController = require("../controllers/laundryController");
const { requireAuth, requireRole } = require("../middlewares/requireAuth");

router.get("/", requireAuth, laundryController.getAll);
router.get("/:id", requireAuth, laundryController.getById);

router.post("/", requireAuth, laundryController.create);
router.put("/:id", requireAuth, laundryController.update);
router.delete("/:id", requireAuth, requireRole("admin"), laundryController.remove);

module.exports = router;