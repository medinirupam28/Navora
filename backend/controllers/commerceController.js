const mongoose = require("mongoose");

const Product = require("../models/Product");
const User = require("../models/User");

const isValidObjectId = (value) => mongoose.Types.ObjectId.isValid(value);

const populateUserCommerce = async (userId) =>
  User.findById(userId)
    .populate("cart.product", "title price category image stock rating")
    .populate("wishlist.product", "title price category image stock rating");

const buildCartResponse = (user) => {
  const items = user.cart
    .filter((item) => item.product)
    .map((item) => ({
      product: item.product,
      quantity: item.quantity,
      lineTotal: Number((item.product.price * item.quantity).toFixed(2)),
      addedAt: item.addedAt,
    }));

  const itemCount = items.reduce((total, item) => total + item.quantity, 0);
  const subtotal = Number(
    items.reduce((total, item) => total + item.lineTotal, 0).toFixed(2),
  );

  return {
    items,
    itemCount,
    subtotal,
  };
};

const buildWishlistResponse = (user) => ({
  items: user.wishlist
    .filter((item) => item.product)
    .map((item) => ({
      product: item.product,
      addedAt: item.addedAt,
    })),
  count: user.wishlist.filter((item) => item.product).length,
});

const getCommerceSnapshot = async (req, res, next) => {
  try {
    const user = await populateUserCommerce(req.user._id);

    if (!user) {
      res.status(404);
      throw new Error("User not found");
    }

    res.status(200).json({
      cart: buildCartResponse(user),
      wishlist: buildWishlistResponse(user),
    });
  } catch (error) {
    next(error);
  }
};

const addToCart = async (req, res, next) => {
  try {
    const { productId, quantity = 1 } = req.body;

    if (!productId || !isValidObjectId(productId)) {
      res.status(400);
      throw new Error("A valid productId is required");
    }

    const normalizedQuantity = Number(quantity) || 1;

    if (normalizedQuantity < 1) {
      res.status(400);
      throw new Error("Quantity must be at least 1");
    }

    const [user, product] = await Promise.all([
      User.findById(req.user._id),
      Product.findById(productId),
    ]);

    if (!user) {
      res.status(404);
      throw new Error("User not found");
    }

    if (!product) {
      res.status(404);
      throw new Error("Product not found");
    }

    const existingCartItem = user.cart.find(
      (item) => String(item.product) === String(productId),
    );
    const nextQuantity = existingCartItem
      ? existingCartItem.quantity + normalizedQuantity
      : normalizedQuantity;

    if (nextQuantity > product.stock) {
      res.status(400);
      throw new Error(`Only ${product.stock} units available in stock`);
    }

    if (existingCartItem) {
      existingCartItem.quantity = nextQuantity;
    } else {
      user.cart.push({
        product: productId,
        quantity: normalizedQuantity,
      });
    }

    await user.save();

    const populatedUser = await populateUserCommerce(user._id);
    res.status(200).json(buildCartResponse(populatedUser));
  } catch (error) {
    next(error);
  }
};

const updateCartItemQuantity = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const { quantity } = req.body;

    if (!isValidObjectId(productId)) {
      res.status(400);
      throw new Error("A valid productId is required");
    }

    const normalizedQuantity = Number(quantity);

    if (!normalizedQuantity || normalizedQuantity < 1) {
      res.status(400);
      throw new Error("Quantity must be at least 1");
    }

    const [user, product] = await Promise.all([
      User.findById(req.user._id),
      Product.findById(productId),
    ]);

    if (!user) {
      res.status(404);
      throw new Error("User not found");
    }

    if (!product) {
      res.status(404);
      throw new Error("Product not found");
    }

    if (normalizedQuantity > product.stock) {
      res.status(400);
      throw new Error(`Only ${product.stock} units available in stock`);
    }

    const cartItem = user.cart.find(
      (item) => String(item.product) === String(productId),
    );

    if (!cartItem) {
      res.status(404);
      throw new Error("Cart item not found");
    }

    cartItem.quantity = normalizedQuantity;
    await user.save();

    const populatedUser = await populateUserCommerce(user._id);
    res.status(200).json(buildCartResponse(populatedUser));
  } catch (error) {
    next(error);
  }
};

const removeFromCart = async (req, res, next) => {
  try {
    const { productId } = req.params;

    if (!isValidObjectId(productId)) {
      res.status(400);
      throw new Error("A valid productId is required");
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      res.status(404);
      throw new Error("User not found");
    }

    user.cart = user.cart.filter(
      (item) => String(item.product) !== String(productId),
    );

    await user.save();

    const populatedUser = await populateUserCommerce(user._id);
    res.status(200).json(buildCartResponse(populatedUser));
  } catch (error) {
    next(error);
  }
};

const getWishlist = async (req, res, next) => {
  try {
    const user = await populateUserCommerce(req.user._id);

    if (!user) {
      res.status(404);
      throw new Error("User not found");
    }

    res.status(200).json(buildWishlistResponse(user));
  } catch (error) {
    next(error);
  }
};

const addToWishlist = async (req, res, next) => {
  try {
    const { productId } = req.body;

    if (!productId || !isValidObjectId(productId)) {
      res.status(400);
      throw new Error("A valid productId is required");
    }

    const [user, product] = await Promise.all([
      User.findById(req.user._id),
      Product.findById(productId),
    ]);

    if (!user) {
      res.status(404);
      throw new Error("User not found");
    }

    if (!product) {
      res.status(404);
      throw new Error("Product not found");
    }

    const exists = user.wishlist.some(
      (item) => String(item.product) === String(productId),
    );

    if (!exists) {
      user.wishlist.push({ product: productId });
      await user.save();
    }

    const populatedUser = await populateUserCommerce(user._id);
    res.status(200).json(buildWishlistResponse(populatedUser));
  } catch (error) {
    next(error);
  }
};

const removeFromWishlist = async (req, res, next) => {
  try {
    const { productId } = req.params;

    if (!isValidObjectId(productId)) {
      res.status(400);
      throw new Error("A valid productId is required");
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      res.status(404);
      throw new Error("User not found");
    }

    user.wishlist = user.wishlist.filter(
      (item) => String(item.product) !== String(productId),
    );

    await user.save();

    const populatedUser = await populateUserCommerce(user._id);
    res.status(200).json(buildWishlistResponse(populatedUser));
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCommerceSnapshot,
  addToCart,
  updateCartItemQuantity,
  removeFromCart,
  getWishlist,
  addToWishlist,
  removeFromWishlist,
};
