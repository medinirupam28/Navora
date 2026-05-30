const express = require("express");

const {
  placeOrder,
  getOrderHistory,
  getOrderDetails,
} = require("../controllers/orderController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);

router.post("/", placeOrder);
router.get("/", getOrderHistory);
router.get("/:orderId", getOrderDetails);

module.exports = router;
