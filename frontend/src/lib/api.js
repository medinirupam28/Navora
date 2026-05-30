const API_BASE_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000/api";

const buildQueryString = (query = {}) => {
  const searchParams = new URLSearchParams();

  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      searchParams.set(key, value);
    }
  });

  const search = searchParams.toString();
  return search ? `?${search}` : "";
};

const request = async (path, options = {}) => {
  const { token, body, headers, ...restOptions } = options;

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...restOptions,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || "Request failed");
  }

  return data;
};

const authApi = {
  register: (payload) =>
    request("/auth/register", {
      method: "POST",
      body: payload,
    }),
  login: (payload) =>
    request("/auth/login", {
      method: "POST",
      body: payload,
    }),
  getCurrentUser: (token) =>
    request("/auth/me", {
      method: "GET",
      token,
    }),
};

const productApi = {
  list: (query = {}) => request(`/products${buildQueryString(query)}`),
  search: (query = {}) => request(`/products/search${buildQueryString(query)}`),
  getCategories: () => request("/products/categories"),
  getById: (productId) => request(`/products/${productId}`),
};

const commerceApi = {
  getSnapshot: (token) =>
    request("/commerce", {
      method: "GET",
      token,
    }),
  addToCart: (token, payload) =>
    request("/commerce/cart", {
      method: "POST",
      token,
      body: payload,
    }),
  updateCartQuantity: (token, productId, payload) =>
    request(`/commerce/cart/${productId}`, {
      method: "PUT",
      token,
      body: payload,
    }),
  removeFromCart: (token, productId) =>
    request(`/commerce/cart/${productId}`, {
      method: "DELETE",
      token,
    }),
  addToWishlist: (token, payload) =>
    request("/commerce/wishlist", {
      method: "POST",
      token,
      body: payload,
    }),
  removeFromWishlist: (token, productId) =>
    request(`/commerce/wishlist/${productId}`, {
      method: "DELETE",
      token,
    }),
};

const orderApi = {
  placeOrder: (token) =>
    request("/orders", {
      method: "POST",
      token,
    }),
  getHistory: (token) =>
    request("/orders", {
      method: "GET",
      token,
    }),
  getDetails: (token, orderId) =>
    request(`/orders/${orderId}`, {
      method: "GET",
      token,
    }),
};

const adminApi = {
  getDashboard: (token) =>
    request("/admin/dashboard", {
      method: "GET",
      token,
    }),
  getOrders: (token) =>
    request("/admin/orders", {
      method: "GET",
      token,
    }),
  updateOrderStatus: (token, orderId, payload) =>
    request(`/admin/orders/${orderId}`, {
      method: "PATCH",
      token,
      body: payload,
    }),
  createProduct: (token, payload) =>
    request("/products", {
      method: "POST",
      token,
      body: payload,
    }),
  updateProduct: (token, productId, payload) =>
    request(`/products/${productId}`, {
      method: "PUT",
      token,
      body: payload,
    }),
  deleteProduct: (token, productId) =>
    request(`/products/${productId}`, {
      method: "DELETE",
      token,
    }),
};

const intelligenceApi = {
  shoppingAssistant: (payload) =>
    request("/intelligence/assistant", {
      method: "POST",
      body: payload,
    }),
  compareProducts: (payload) =>
    request("/intelligence/compare", {
      method: "POST",
      body: payload,
    }),
  giftFinder: (payload) =>
    request("/intelligence/gift-finder", {
      method: "POST",
      body: payload,
    }),
  productHighlights: (payload) =>
    request("/intelligence/highlights", {
      method: "POST",
      body: payload,
    }),
  goalShopping: (payload) =>
    request("/intelligence/goal-stack", {
      method: "POST",
      body: payload,
    }),
};

export { API_BASE_URL, adminApi, authApi, commerceApi, intelligenceApi, orderApi, productApi };
