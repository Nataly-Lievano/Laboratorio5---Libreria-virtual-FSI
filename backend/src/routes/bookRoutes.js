const express = require("express");
const router = express.Router();
const bookController = require("../controllers/bookController");
const { protect, authorize } = require("../middleware/auth");

router.get("/", bookController.getBooks);
router.get("/admin/all", protect, authorize("admin"), bookController.getAdminBooks);
router.get("/:id", bookController.getBookById);
router.post("/", protect, authorize("admin"), bookController.createBook);
router.put("/:id", protect, authorize("admin"), bookController.updateBook);
router.patch(
  "/:id/status",
  protect,
  authorize("admin"),
  bookController.toggleBookStatus
);

module.exports = router;
