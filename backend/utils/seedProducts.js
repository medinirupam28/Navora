const Product = require("../models/Product");
const sampleProducts = require("../data/sampleProducts");

const seedProducts = async () => {
  const existingProducts = await Product.countDocuments();

  if (existingProducts > 0) {
    return;
  }

  await Product.insertMany(sampleProducts);
  console.log(`Seeded ${sampleProducts.length} sample products`);
};

module.exports = seedProducts;
