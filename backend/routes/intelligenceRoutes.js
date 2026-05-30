const express = require("express");

const {
  shoppingAssistant,
  compareProducts,
  giftFinder,
  productHighlights,
  goalShopping,
} = require("../controllers/intelligenceController");

const router = express.Router();

router.post("/assistant", shoppingAssistant);
router.post("/compare", compareProducts);
router.post("/gift-finder", giftFinder);
router.post("/highlights", productHighlights);
router.post("/goal-stack", goalShopping);

module.exports = router;
