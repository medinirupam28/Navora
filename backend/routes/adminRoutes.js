const express = require("express");

const {
  getDashboardSummary,
  getAllOrders,
  updateOrderStatus,
} = require("../controllers/adminController");
const { protect } = require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/adminMiddleware");

const router = express.Router();

router.use(protect, adminOnly);

router.get("/dashboard", getDashboardSummary);
router.get("/orders", getAllOrders);
router.patch("/orders/:orderId", updateOrderStatus);

module.exports = router;
