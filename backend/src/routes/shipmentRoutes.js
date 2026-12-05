const express = require("express");
const router = express.Router();
const shipmentController = require("../controllers/shipmentController");
const { protect, authorize } = require("../middleware/auth");

router.get("/my", protect, shipmentController.getMyShipments);
router.get("/", protect, authorize("admin"), shipmentController.getAllShipments);
router.patch(
  "/:id",
  protect,
  authorize("admin"),
  shipmentController.updateShipment
);

module.exports = router;
