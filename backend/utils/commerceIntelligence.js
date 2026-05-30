const Product = require("../models/Product");

const GOAL_PROFILES = [
  {
    label: "youtube",
    matches: ["youtuber", "youtube", "creator", "video", "recording", "content"],
    categories: ["Audio", "Displays", "Workspace"],
    tags: ["wireless", "monitor", "creative", "productivity", "premium"],
  },
  {
    label: "web development",
    matches: ["web development", "developer", "coding", "programming", "learn code", "engineer"],
    categories: ["Workspace", "Displays", "Audio"],
    tags: ["keyboard", "monitor", "desk", "productivity", "focus"],
  },
  {
    label: "study",
    matches: ["study", "student", "engineering", "college", "learning"],
    categories: ["Workspace", "Audio", "Lifestyle"],
    tags: ["focus", "desk", "keyboard", "lighting", "gift"],
  },
  {
    label: "fitness",
    matches: ["gym", "fitness", "workout", "running", "health"],
    categories: ["Wearables", "Audio", "Travel"],
    tags: ["fitness", "health", "portable", "travel"],
  },
];

const tokenize = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);

const parseBudget = (value) => {
  if (value === undefined || value === null || value === "") {
    return null;
  }

  const normalized = String(value).toLowerCase().replace(/,/g, "");
  const shorthandMatch = normalized.match(/(\d+(?:\.\d+)?)\s*k\b/);

  if (shorthandMatch) {
    return Number(shorthandMatch[1]) * 1000;
  }

  const numbers = normalized.match(/\d+(?:\.\d+)?/g);
  return numbers ? Number(numbers[numbers.length - 1]) : null;
};

const findGoalProfile = (text) => {
  const lowered = String(text || "").toLowerCase();
  return GOAL_PROFILES.find((profile) =>
    profile.matches.some((match) => lowered.includes(match)),
  );
};

const collectIntentTerms = (text) => {
  const tokens = tokenize(text);
  const profile = findGoalProfile(text);

  return {
    tokens,
    profile,
    categories: profile?.categories || [],
    tags: profile?.tags || [],
  };
};

const getProductCorpus = (product) =>
  [
    product.title,
    product.description,
    product.category,
    ...(product.tags || []),
  ]
    .join(" ")
    .toLowerCase();

const scoreProduct = (product, criteria = {}) => {
  const corpus = getProductCorpus(product);
  const budget = parseBudget(criteria.budget ?? criteria.query ?? "");
  const terms = collectIntentTerms(criteria.query || `${criteria.person || ""} ${criteria.purpose || ""} ${criteria.goal || ""}`);
  let score = product.rating * 22 + Math.min(product.stock, 20);
  const reasons = [];

  terms.tokens.forEach((token) => {
    if (corpus.includes(token)) {
      score += 8;
      reasons.push(`Matches "${token}"`);
    }
  });

  terms.categories.forEach((category) => {
    if (product.category === category) {
      score += 16;
      reasons.push(`Fits the ${category} category`);
    }
  });

  terms.tags.forEach((tag) => {
    if (corpus.includes(tag.toLowerCase())) {
      score += 10;
      reasons.push(`Supports ${tag}`);
    }
  });

  if (budget) {
    if (product.price <= budget) {
      score += 18;
      reasons.push(`Within the ${budget} budget`);
    } else {
      score -= 28;
      reasons.push(`Above the ${budget} budget`);
    }
  }

  if (criteria.purpose && /(gift|present|surprise)/i.test(criteria.purpose)) {
    if (["Lifestyle", "Audio", "Travel"].includes(product.category)) {
      score += 12;
      reasons.push("Feels gift-friendly");
    }
  }

  if (criteria.goal && terms.profile) {
    score += 10;
    reasons.push(`Supports a ${terms.profile.label} setup`);
  }

  return {
    score,
    reasons: [...new Set(reasons)].slice(0, 3),
  };
};

const buildHighlights = (product) => {
  const strengths = [
    `${product.rating.toFixed(1)} rating gives it dependable social proof`,
    `${product.stock} units in stock means it is ready to ship`,
  ];

  if (product.price <= 120) {
    strengths.push("Accessible pricing makes it easier to recommend broadly");
  } else if (product.price >= 250) {
    strengths.push("Premium pricing positions it as a higher-performance pick");
  }

  const weaknesses = [];

  if (product.stock <= 5) {
    weaknesses.push("Low stock could make it hard to buy at the right moment");
  }

  if (product.rating < 4.4) {
    weaknesses.push("Rating is solid but not the strongest in the catalog");
  }

  if (product.price >= 300) {
    weaknesses.push("Higher cost makes it a tougher fit for budget-conscious shoppers");
  }

  if (weaknesses.length === 0) {
    weaknesses.push("Its main tradeoff is choosing it over more specialized alternatives");
  }

  const bestUseCases = [
    `Best suited for shoppers exploring ${product.category.toLowerCase()} gear`,
    ...(product.tags || []).slice(0, 2).map((tag) => `Great when ${tag} matters most`),
  ];

  return {
    strengths: [...new Set(strengths)].slice(0, 3),
    weaknesses: [...new Set(weaknesses)].slice(0, 3),
    bestUseCases: [...new Set(bestUseCases)].slice(0, 3),
  };
};

const rankProducts = (products, criteria, limit = 4) =>
  products
    .map((product) => {
      const scored = scoreProduct(product, criteria);
      return {
        product,
        score: scored.score,
        reasons: scored.reasons,
      };
    })
    .sort((left, right) => right.score - left.score || right.product.rating - left.product.rating)
    .slice(0, limit);

const pickStack = (products, goal, budget) => {
  const ranked = rankProducts(products, { goal, budget, query: goal }, 8);
  const usedCategories = new Set();
  const stack = [];
  const budgetValue = parseBudget(budget) || Infinity;
  let runningTotal = 0;

  ranked.forEach((entry) => {
    if (stack.length >= 4) {
      return;
    }

    if (usedCategories.has(entry.product.category)) {
      return;
    }

    if (runningTotal + entry.product.price > budgetValue) {
      return;
    }

    stack.push(entry);
    usedCategories.add(entry.product.category);
    runningTotal += entry.product.price;
  });

  if (stack.length === 0) {
    return ranked.slice(0, 3);
  }

  return stack;
};

const getCatalogProducts = async () =>
  Product.find({ stock: { $gt: 0 } }).sort({ rating: -1, createdAt: -1 });

const buildRecommendationPayload = (entry) => ({
  ...entry.product.toObject(),
  whyItFits: entry.reasons,
  highlights: buildHighlights(entry.product),
});

const runShoppingAssistant = async (query) => {
  const products = await getCatalogProducts();
  const recommendations = rankProducts(products, { query }, 5).map(buildRecommendationPayload);

  return {
    query,
    detectedBudget: parseBudget(query),
    recommendations,
    analysis:
      recommendations.length > 0
        ? `These picks were ranked by how well they match the language in your request, rating quality, stock readiness, and budget fit.`
        : "No strong matches were found in the current catalog.",
  };
};

const runComparison = async (productIds) => {
  const products = await Product.find({ _id: { $in: productIds } });

  const byValue = [...products].sort(
    (left, right) => right.rating / right.price - left.rating / left.price,
  )[0];
  const byPerformance = [...products].sort(
    (left, right) => right.rating * right.price - left.rating * left.price,
  )[0];
  const byBeginner = [...products].sort(
    (left, right) => left.price - right.price || right.rating - left.rating,
  )[0];
  const byPremium = [...products].sort(
    (left, right) => right.price - left.price || right.rating - left.rating,
  )[0];

  return {
    picks: {
      bestValue: byValue ? { productId: byValue._id, title: byValue.title } : null,
      bestPerformance: byPerformance ? { productId: byPerformance._id, title: byPerformance.title } : null,
      bestBeginner: byBeginner ? { productId: byBeginner._id, title: byBeginner.title } : null,
      bestPremium: byPremium ? { productId: byPremium._id, title: byPremium.title } : null,
    },
    products: products.map((product) => ({
      ...product.toObject(),
      highlights: buildHighlights(product),
    })),
    narrative:
      "Value rewards the strongest rating-to-price balance, performance leans toward the most capable high-end option, beginner choice stays approachable, and premium identifies the most upscale buy.",
  };
};

const runGiftFinder = async ({ person, budget, purpose }) => {
  const products = await getCatalogProducts();
  const recommendations = rankProducts(
    products,
    { person, budget, purpose, query: `${person} ${purpose}` },
    4,
  ).map(buildRecommendationPayload);

  return {
    brief: { person, budget: parseBudget(budget), purpose },
    recommendations,
    strategy:
      "Gift matches are ranked on budget fit, broad usefulness, portability, and how naturally each product supports the stated purpose.",
  };
};

const runHighlights = async (productId) => {
  const product = await Product.findById(productId);

  if (!product) {
    throw new Error("Product not found");
  }

  return {
    product: product.toObject(),
    highlights: buildHighlights(product),
  };
};

const runGoalShopping = async ({ goal, budget }) => {
  const products = await getCatalogProducts();
  const stack = pickStack(products, goal, budget).map((entry) => buildRecommendationPayload(entry));
  const totalPrice = Number(
    stack.reduce((total, product) => total + product.price, 0).toFixed(2),
  );

  return {
    goal,
    budget: parseBudget(budget),
    totalPrice,
    stack,
    plan:
      "This stack spreads the budget across complementary categories so the shopper gets a more complete setup instead of a single strong item.",
  };
};

module.exports = {
  runShoppingAssistant,
  runComparison,
  runGiftFinder,
  runHighlights,
  runGoalShopping,
};
