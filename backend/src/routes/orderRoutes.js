const express = require("express");
const router = express.Router();
const orderController = require("../controllers/orderController");
const { protect, authorize } = require("../middleware/auth");

router.get("/my", protect, orderController.getMyOrders);
router.get("/", protect, authorize("admin"), orderController.getAllOrders);
router.get("/:id", protect, orderController.getOrderById);
router.get("/:orderId/download/:bookId", protect, orderController.downloadEbook);
router.patch(
  "/:id/status",
  protect,
  authorize("admin"),
  orderController.updateOrderStatus
);

module.exports = router;
