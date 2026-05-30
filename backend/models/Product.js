const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
    },
    price: {
      type: Number,
      required: [true, "Price is required"],
      min: [0, "Price cannot be negative"],
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      trim: true,
    },
    image: {
      type: String,
      default:
        "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=900&q=80",
      trim: true,
    },
    stock: {
      type: Number,
      default: 0,
      min: [0, "Stock cannot be negative"],
    },
    rating: {
      type: Number,
      default: 0,
      min: [0, "Rating cannot be below 0"],
      max: [5, "Rating cannot be above 5"],
    },
    tags: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  },
);

productSchema.index({ title: "text", description: "text", category: "text", tags: "text" });
productSchema.index({ category: 1, createdAt: -1 });

productSchema.pre("save", function normalizeProduct() {
  this.title = this.title.trim();
  this.description = this.description.trim();
  this.category = this.category.trim();
  this.tags = this.tags
    .map((tag) => tag.trim().toLowerCase())
    .filter(Boolean);
});

module.exports = mongoose.model("Product", productSchema);
