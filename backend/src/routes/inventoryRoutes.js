const express = require("express");
const router = express.Router();
const inventoryController = require("../controllers/inventoryController");
const { protect, authorize } = require("../middleware/auth");

router.get("/", protect, authorize("admin"), inventoryController.getInventory);
router.patch(
  "/:bookId",
  protect,
  authorize("admin"),
  inventoryController.updateStock
);
router.post("/validate", protect, inventoryController.validateCartStock);

module.exports = router;
