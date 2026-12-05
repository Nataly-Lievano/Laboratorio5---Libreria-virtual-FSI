const express = require("express");
const router = express.Router();
const paymentController = require("../controllers/paymentController");
const { protect, authorize } = require("../middleware/auth");

router.post("/create-order", protect, paymentController.createOrder);
router.post("/capture-order", protect, paymentController.captureOrder);
router.get("/my", protect, paymentController.getMyPayments);
router.get("/", protect, authorize("admin"), paymentController.getAllPayments);

module.exports = router;
