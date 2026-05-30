import { useEffect, useState } from "react";

import useAuth from "../hooks/useAuth";
import { adminApi, productApi } from "../lib/api";

const createInitialFormState = () => ({
  title: "",
  description: "",
  price: "",
  category: "",
  image: "",
  stock: "",
  rating: "",
  tags: "",
});

const fetchDashboardData = async (token) => {
  const [summaryResponse, ordersResponse, productsResponse] = await Promise.all([
    adminApi.getDashboard(token),
    adminApi.getOrders(token),
    productApi.list({ sort: "newest", limit: 100 }),
  ]);

  return {
    summaryResponse,
    ordersResponse,
    productsResponse,
  };
};

const AdminDashboardPage = () => {
  const { token } = useAuth();
  const [summary, setSummary] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [formState, setFormState] = useState(createInitialFormState());
  const [editingProductId, setEditingProductId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    const load = async () => {
      if (!token) {
        return;
      }

      setIsLoading(true);
      setError("");

      try {
        const { summaryResponse, ordersResponse, productsResponse } =
          await fetchDashboardData(token);

        if (ignore) {
          return;
        }

        setSummary(summaryResponse);
        setOrders(ordersResponse.orders);
        setProducts(productsResponse.products);
      } catch (loadError) {
        if (!ignore) {
          setError(loadError.message);
        }
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    };

    load();

    return () => {
      ignore = true;
    };
  }, [token]);

  const loadDashboard = async () => {
    if (!token) {
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const { summaryResponse, ordersResponse, productsResponse } =
        await fetchDashboardData(token);

      setSummary(summaryResponse);
      setOrders(ordersResponse.orders);
      setProducts(productsResponse.products);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setEditingProductId(null);
    setFormState(createInitialFormState());
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormState((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleEdit = (product) => {
    setEditingProductId(product._id);
    setFormState({
      title: product.title,
      description: product.description,
      price: String(product.price),
      category: product.category,
      image: product.image,
      stock: String(product.stock),
      rating: String(product.rating),
      tags: product.tags.join(", "),
    });
    setMessage("");
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");

    const payload = {
      ...formState,
      price: Number(formState.price),
      stock: Number(formState.stock),
      rating: Number(formState.rating),
      tags: formState.tags,
    };

    try {
      if (editingProductId) {
        await adminApi.updateProduct(token, editingProductId, payload);
        setMessage("Product updated");
      } else {
        await adminApi.createProduct(token, payload);
        setMessage("Product created");
      }

      resetForm();
      await loadDashboard();
    } catch (submissionError) {
      setError(submissionError.message);
    }
  };

  const handleDelete = async (productId) => {
    setMessage("");
    setError("");

    try {
      await adminApi.deleteProduct(token, productId);
      setMessage("Product deleted");
      if (editingProductId === productId) {
        resetForm();
      }
      await loadDashboard();
    } catch (deleteError) {
      setError(deleteError.message);
    }
  };

  const handleStatusChange = async (orderId, status) => {
    setMessage("");
    setError("");

    try {
      const updatedOrder = await adminApi.updateOrderStatus(token, orderId, { status });
      setOrders((current) =>
        current.map((order) => (order._id === updatedOrder._id ? updatedOrder : order)),
      );
      setMessage("Order status updated");
    } catch (updateError) {
      setError(updateError.message);
    }
  };

  return (
    <div className="page-stack">
      <section className="catalog-hero">
        <div>
          <p className="eyebrow">Admin Dashboard</p>
          <h1>Run products, inventory, and order flow from one surface</h1>
          <p className="hero-panel__text">
            Manage the live catalog, keep stock healthy, and move orders through fulfillment without leaving the storefront.
          </p>
        </div>
      </section>

      {message ? <p className="form-message admin-message">{message}</p> : null}
      {error ? <p className="form-message form-message--error">{error}</p> : null}
      {isLoading ? <p className="section-message">Loading dashboard...</p> : null}

      {summary ? (
        <section className="admin-metrics">
          <article className="stat-card">
            <strong>{summary.metrics.productCount}</strong>
            <span>products</span>
          </article>
          <article className="stat-card">
            <strong>{summary.metrics.orderCount}</strong>
            <span>orders</span>
          </article>
          <article className="stat-card">
            <strong>{summary.metrics.userCount}</strong>
            <span>users</span>
          </article>
          <article className="stat-card">
            <strong>${summary.metrics.revenue.toFixed(2)}</strong>
            <span>gross revenue</span>
          </article>
        </section>
      ) : null}

      <section className="admin-layout">
        <div className="section-block admin-form-panel">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Catalog Manager</p>
              <h2>{editingProductId ? "Edit product" : "Add product"}</h2>
            </div>
          </div>

          <form className="admin-form" onSubmit={handleSubmit}>
            <label className="field">
              <span>Title</span>
              <input name="title" value={formState.title} onChange={handleChange} required />
            </label>
            <label className="field">
              <span>Description</span>
              <textarea
                className="field__textarea"
                name="description"
                value={formState.description}
                onChange={handleChange}
                required
              />
            </label>
            <div className="admin-form__grid">
              <label className="field">
                <span>Price</span>
                <input name="price" type="number" min="0" step="0.01" value={formState.price} onChange={handleChange} required />
              </label>
              <label className="field">
                <span>Category</span>
                <input name="category" value={formState.category} onChange={handleChange} required />
              </label>
              <label className="field">
                <span>Stock</span>
                <input name="stock" type="number" min="0" value={formState.stock} onChange={handleChange} required />
              </label>
              <label className="field">
                <span>Rating</span>
                <input name="rating" type="number" min="0" max="5" step="0.1" value={formState.rating} onChange={handleChange} required />
              </label>
            </div>
            <label className="field">
              <span>Image URL</span>
              <input name="image" value={formState.image} onChange={handleChange} />
            </label>
            <label className="field">
              <span>Tags</span>
              <input name="tags" value={formState.tags} onChange={handleChange} placeholder="comma, separated, tags" />
            </label>

            <div className="detail-actions">
              <button className="primary-button" type="submit">
                {editingProductId ? "Save changes" : "Create product"}
              </button>
              {editingProductId ? (
                <button className="ghost-button" type="button" onClick={resetForm}>
                  Cancel edit
                </button>
              ) : null}
            </div>
          </form>
        </div>

        <aside className="section-block admin-side-panel">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Inventory Radar</p>
              <h2>Low stock watch</h2>
            </div>
          </div>

          <div className="orders-list">
            {(summary?.lowStockProducts || []).map((product) => (
              <article key={product._id} className="order-card">
                <div>
                  <h3>{product.title}</h3>
                  <p className="product-card__description">{product.category}</p>
                </div>
                <div className="order-card__summary">
                  <strong>{product.stock}</strong>
                  <span>units left</span>
                </div>
              </article>
            ))}
          </div>
        </aside>
      </section>

      <section className="section-block">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Products</p>
            <h2>Manage live inventory</h2>
          </div>
        </div>

        <div className="admin-product-grid">
          {products.map((product) => (
            <article key={product._id} className="admin-product-card">
              <img src={product.image} alt={product.title} />
              <div className="admin-product-card__content">
                <div>
                  <p className="badge badge--ghost">{product.category}</p>
                  <h3>{product.title}</h3>
                  <p className="product-card__description">
                    ${product.price.toFixed(2)} · {product.stock} in stock · {product.rating.toFixed(1)} ★
                  </p>
                </div>
                <div className="detail-actions">
                  <button className="ghost-button" type="button" onClick={() => handleEdit(product)}>
                    Edit
                  </button>
                  <button className="text-button" type="button" onClick={() => handleDelete(product._id)}>
                    Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="section-block">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Orders</p>
            <h2>Manage fulfillment</h2>
          </div>
        </div>

        <div className="orders-list">
          {orders.map((order) => (
            <article key={order._id} className="order-card order-card--admin">
              <div>
                <p className="badge">Order</p>
                <h3>#{order._id.slice(-8).toUpperCase()}</h3>
                <p className="product-card__description">
                  {order.user?.name} · {order.user?.email}
                </p>
              </div>
              <div className="order-card__summary">
                <strong>${order.subtotal.toFixed(2)}</strong>
                <span>{order.itemCount} items</span>
              </div>
              <label className="sort-field admin-status-field">
                <span>Status</span>
                <select
                  value={order.status}
                  onChange={(event) => handleStatusChange(order._id, event.target.value)}
                >
                  {(summary?.orderStatuses || []).map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </label>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};

export default AdminDashboardPage;
