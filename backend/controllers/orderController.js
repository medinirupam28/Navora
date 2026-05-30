const mongoose = require("mongoose");

const Order = require("../models/Order");
const Product = require("../models/Product");
const User = require("../models/User");

const formatOrder = (order) => ({
  _id: order._id,
  user: order.user,
  items: order.items,
  itemCount: order.itemCount,
  subtotal: order.subtotal,
  status: order.status,
  placedAt: order.placedAt,
  createdAt: order.createdAt,
});

const ORDER_STATUSES = ["placed", "processing", "shipped", "delivered", "cancelled"];

const placeOrder = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      res.status(404);
      throw new Error("User not found");
    }

    if (user.cart.length === 0) {
      res.status(400);
      throw new Error("Your cart is empty");
    }

    const productIds = user.cart.map((item) => item.product);
    const products = await Product.find({ _id: { $in: productIds } });
    const productMap = new Map(products.map((product) => [String(product._id), product]));

    const orderItems = user.cart.map((cartItem) => {
      const product = productMap.get(String(cartItem.product));

      if (!product) {
        throw new Error("One or more products in your cart no longer exist");
      }

      if (cartItem.quantity > product.stock) {
        throw new Error(`Insufficient stock for ${product.title}`);
      }

      return {
        product: product._id,
        title: product.title,
        image: product.image,
        price: product.price,
        category: product.category,
        quantity: cartItem.quantity,
      };
    });

    orderItems.forEach((item) => {
      const product = productMap.get(String(item.product));
      product.stock -= item.quantity;
    });

    await Promise.all(products.map((product) => product.save()));

    const itemCount = orderItems.reduce((total, item) => total + item.quantity, 0);
    const subtotal = Number(
      orderItems
        .reduce((total, item) => total + item.price * item.quantity, 0)
        .toFixed(2),
    );

    const order = await Order.create({
      user: user._id,
      items: orderItems,
      itemCount,
      subtotal,
      status: "placed",
    });

    user.cart = [];
    await user.save();

    res.status(201).json(formatOrder(order));
  } catch (error) {
    if (res.statusCode === 200) {
      res.status(400);
    }

    next(error);
  }
};

const getOrderHistory = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });

    res.status(200).json({
      orders: orders.map(formatOrder),
      total: orders.length,
    });
  } catch (error) {
    next(error);
  }
};

const getOrderDetails = async (req, res, next) => {
  try {
    const { orderId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(orderId)) {
      res.status(404);
      throw new Error("Order not found");
    }

    const order = await Order.findById(orderId);

    if (!order || String(order.user) !== String(req.user._id)) {
      res.status(404);
      throw new Error("Order not found");
    }

    res.status(200).json(formatOrder(order));
  } catch (error) {
    next(error);
  }
};

module.exports = {
  ORDER_STATUSES,
  placeOrder,
  getOrderHistory,
  getOrderDetails,
};
