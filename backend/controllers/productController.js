const mongoose = require("mongoose");

const Product = require("../models/Product");

const SORT_OPTIONS = {
  newest: { createdAt: -1 },
  "price-asc": { price: 1 },
  "price-desc": { price: -1 },
  "rating-desc": { rating: -1 },
  "title-asc": { title: 1 },
};

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const normalizeTags = (tags) => {
  if (!tags) {
    return [];
  }

  if (Array.isArray(tags)) {
    return tags.map((tag) => String(tag).trim()).filter(Boolean);
  }

  return String(tags)
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);
};

const buildProductFilters = ({ q, category }) => {
  const filters = {};

  if (category) {
    filters.category = category;
  }

  if (q) {
    const regex = new RegExp(escapeRegex(q), "i");
    filters.$or = [
      { title: regex },
      { description: regex },
      { category: regex },
      { tags: regex },
    ];
  }

  return filters;
};

const getProducts = async (req, res, next) => {
  try {
    const { q = "", category = "", sort = "newest", limit } = req.query;
    const filters = buildProductFilters({ q, category });
    const sortOption = SORT_OPTIONS[sort] || SORT_OPTIONS.newest;
    const parsedLimit = limit ? Number(limit) : 0;

    const query = Product.find(filters).sort(sortOption);

    if (parsedLimit > 0) {
      query.limit(parsedLimit);
    }

    const products = await query;
    const total = await Product.countDocuments(filters);

    res.status(200).json({
      products,
      total,
      filters: {
        q,
        category,
        sort,
      },
    });
  } catch (error) {
    next(error);
  }
};

const searchProducts = async (req, res, next) => {
  try {
    const { q = "", category = "", sort = "rating-desc", limit = 12 } = req.query;
    const filters = buildProductFilters({ q, category });
    const parsedLimit = Number(limit) || 12;
    const sortOption = SORT_OPTIONS[sort] || SORT_OPTIONS["rating-desc"];

    const products = await Product.find(filters)
      .sort(sortOption)
      .limit(parsedLimit);

    res.status(200).json({
      products,
      total: products.length,
      query: q,
      category,
      sort,
    });
  } catch (error) {
    next(error);
  }
};

const getProductCategories = async (req, res, next) => {
  try {
    const categories = await Product.aggregate([
      {
        $group: {
          _id: "$category",
          count: { $sum: 1 },
        },
      },
      {
        $project: {
          _id: 0,
          name: "$_id",
          count: 1,
        },
      },
      {
        $sort: { count: -1, name: 1 },
      },
    ]);

    res.status(200).json({ categories });
  } catch (error) {
    next(error);
  }
};

const getProductById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(404);
      throw new Error("Product not found");
    }

    const product = await Product.findById(id);

    if (!product) {
      res.status(404);
      throw new Error("Product not found");
    }

    res.status(200).json(product);
  } catch (error) {
    next(error);
  }
};

const createProduct = async (req, res, next) => {
  try {
    const {
      title,
      description,
      price,
      category,
      image,
      stock,
      rating,
      tags,
    } = req.body;

    if (!title || !description || price === undefined || !category) {
      res.status(400);
      throw new Error("Title, description, price, and category are required");
    }

    const product = await Product.create({
      title,
      description,
      price,
      category,
      image,
      stock,
      rating,
      tags: normalizeTags(tags),
    });

    res.status(201).json(product);
  } catch (error) {
    next(error);
  }
};

const updateProduct = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(404);
      throw new Error("Product not found");
    }

    const product = await Product.findById(id);

    if (!product) {
      res.status(404);
      throw new Error("Product not found");
    }

    const updatableFields = [
      "title",
      "description",
      "price",
      "category",
      "image",
      "stock",
      "rating",
    ];

    updatableFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        product[field] = req.body[field];
      }
    });

    if (req.body.tags !== undefined) {
      product.tags = normalizeTags(req.body.tags);
    }

    const updatedProduct = await product.save();
    res.status(200).json(updatedProduct);
  } catch (error) {
    next(error);
  }
};

const deleteProduct = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(404);
      throw new Error("Product not found");
    }

    const product = await Product.findById(id);

    if (!product) {
      res.status(404);
      throw new Error("Product not found");
    }

    await product.deleteOne();

    res.status(200).json({
      message: "Product deleted successfully",
      _id: id,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProducts,
  searchProducts,
  getProductCategories,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
