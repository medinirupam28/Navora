const {
  runShoppingAssistant,
  runComparison,
  runGiftFinder,
  runHighlights,
  runGoalShopping,
} = require("../utils/commerceIntelligence");

const shoppingAssistant = async (req, res, next) => {
  try {
    const { query } = req.body;

    if (!query) {
      res.status(400);
      throw new Error("A natural language query is required");
    }

    res.status(200).json(await runShoppingAssistant(query));
  } catch (error) {
    next(error);
  }
};

const compareProducts = async (req, res, next) => {
  try {
    const { productIds = [] } = req.body;

    if (!Array.isArray(productIds) || productIds.length < 2) {
      res.status(400);
      throw new Error("At least two products are required for comparison");
    }

    res.status(200).json(await runComparison(productIds));
  } catch (error) {
    next(error);
  }
};

const giftFinder = async (req, res, next) => {
  try {
    const { person, budget, purpose } = req.body;

    if (!person || !purpose) {
      res.status(400);
      throw new Error("Person and purpose are required");
    }

    res.status(200).json(await runGiftFinder({ person, budget, purpose }));
  } catch (error) {
    next(error);
  }
};

const productHighlights = async (req, res, next) => {
  try {
    const { productId } = req.body;

    if (!productId) {
      res.status(400);
      throw new Error("A productId is required");
    }

    res.status(200).json(await runHighlights(productId));
  } catch (error) {
    next(error);
  }
};

const goalShopping = async (req, res, next) => {
  try {
    const { goal, budget } = req.body;

    if (!goal) {
      res.status(400);
      throw new Error("A shopping goal is required");
    }

    res.status(200).json(await runGoalShopping({ goal, budget }));
  } catch (error) {
    next(error);
  }
};

module.exports = {
  shoppingAssistant,
  compareProducts,
  giftFinder,
  productHighlights,
  goalShopping,
};
