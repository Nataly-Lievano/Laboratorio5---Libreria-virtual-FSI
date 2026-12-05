const express = require("express");
const router = express.Router();
const userController = require("../controllers/userController");
const { protect, authorize } = require("../middleware/auth");

router.get("/profile", protect, userController.getProfile);
router.put("/profile", protect, userController.updateProfile);
router.get("/", protect, authorize("admin"), userController.getAllUsers);
router.patch(
  "/:id",
  protect,
  authorize("admin"),
  userController.updateUserRoleOrStatus
);

module.exports = router;
