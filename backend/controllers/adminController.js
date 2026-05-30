const mongoose = require("mongoose");

const Product = require("../models/Product");
const Order = require("../models/Order");
const User = require("../models/User");
const { ORDER_STATUSES } = require("./orderController");

const formatAdminOrder = (order) => ({
  _id: order._id,
  user: order.user
    ? {
        _id: order.user._id,
        name: order.user.name,
        email: order.user.email,
      }
    : null,
  items: order.items,
  itemCount: order.itemCount,
  subtotal: order.subtotal,
  status: order.status,
  placedAt: order.placedAt,
  createdAt: order.createdAt,
});

const getDashboardSummary = async (req, res, next) => {
  try {
    const [productCount, userCount, orderCount, lowStockProducts, revenueAgg, recentOrders] =
      await Promise.all([
        Product.countDocuments(),
        User.countDocuments(),
        Order.countDocuments(),
        Product.find({ stock: { $lte: 10 } })
          .sort({ stock: 1, title: 1 })
          .limit(5)
          .select("title stock category price"),
        Order.aggregate([
          {
            $group: {
              _id: null,
              revenue: { $sum: "$subtotal" },
            },
          },
        ]),
        Order.find()
          .sort({ createdAt: -1 })
          .limit(5)
          .populate("user", "name email"),
      ]);

    res.status(200).json({
      metrics: {
        productCount,
        userCount,
        orderCount,
        revenue: Number((revenueAgg[0]?.revenue || 0).toFixed(2)),
      },
      lowStockProducts,
      recentOrders: recentOrders.map(formatAdminOrder),
      orderStatuses: ORDER_STATUSES,
    });
  } catch (error) {
    next(error);
  }
};

const getAllOrders = async (req, res, next) => {
  try {
    const orders = await Order.find()
      .sort({ createdAt: -1 })
      .populate("user", "name email");

    res.status(200).json({
      orders: orders.map(formatAdminOrder),
      total: orders.length,
      statuses: ORDER_STATUSES,
    });
  } catch (error) {
    next(error);
  }
};

const updateOrderStatus = async (req, res, next) => {
  try {
    const { orderId } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(orderId)) {
      res.status(404);
      throw new Error("Order not found");
    }

    if (!ORDER_STATUSES.includes(status)) {
      res.status(400);
      throw new Error("Invalid order status");
    }

    const order = await Order.findById(orderId).populate("user", "name email");

    if (!order) {
      res.status(404);
      throw new Error("Order not found");
    }

    order.status = status;
    await order.save();

    res.status(200).json(formatAdminOrder(order));
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardSummary,
  getAllOrders,
  updateOrderStatus,
};
