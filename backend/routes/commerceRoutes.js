const express = require("express");

const {
  getCommerceSnapshot,
  addToCart,
  updateCartItemQuantity,
  removeFromCart,
  getWishlist,
  addToWishlist,
  removeFromWishlist,
} = require("../controllers/commerceController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);

router.get("/", getCommerceSnapshot);
router.post("/cart", addToCart);
router.put("/cart/:productId", updateCartItemQuantity);
router.delete("/cart/:productId", removeFromCart);
router.get("/wishlist", getWishlist);
router.post("/wishlist", addToWishlist);
router.delete("/wishlist/:productId", removeFromWishlist);

module.exports = router;
