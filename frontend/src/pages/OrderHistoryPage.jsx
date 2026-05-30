import { useEffect, useState } from "react";

import AppLink from "../components/AppLink";
import useCommerce from "../hooks/useCommerce";

const OrderHistoryPage = () => {
  const { getOrderHistory } = useCommerce();
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    const loadOrders = async () => {
      setIsLoading(true);
      setError("");

      try {
        const response = await getOrderHistory();

        if (!ignore) {
          setOrders(response.orders);
        }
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

    loadOrders();

    return () => {
      ignore = true;
    };
  }, [getOrderHistory]);

  return (
    <div className="page-stack">
      <section className="catalog-hero">
        <div>
          <p className="eyebrow">Orders</p>
          <h1>Track your purchase history</h1>
          <p className="hero-panel__text">
            Every placed order is saved in MongoDB and available here as a user-specific timeline.
          </p>
        </div>
      </section>

      <section className="section-block">
        <div className="section-heading">
          <div>
            <p className="eyebrow">History</p>
            <h2>{orders.length} orders recorded</h2>
          </div>
        </div>

        {isLoading ? <p className="section-message">Loading order history...</p> : null}
        {error ? <p className="form-message form-message--error">{error}</p> : null}

        {!isLoading && !error && orders.length === 0 ? (
          <div className="empty-state">
            <h3>No orders yet.</h3>
            <p>Your completed purchases will appear here right after checkout.</p>
            <AppLink className="primary-link" to="/cart">
              Visit cart
            </AppLink>
          </div>
        ) : null}

        <div className="orders-list">
          {orders.map((order) => (
            <article key={order._id} className="order-card">
              <div>
                <p className="badge">Order</p>
                <h3>#{order._id.slice(-8).toUpperCase()}</h3>
                <p className="product-card__description">
                  {new Date(order.placedAt).toLocaleString()}
                </p>
              </div>
              <div className="order-card__summary">
                <strong>${order.subtotal.toFixed(2)}</strong>
                <span>{order.itemCount} items</span>
              </div>
              <AppLink className="secondary-link" to={`/orders/${order._id}`}>
                View details
              </AppLink>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};

export default OrderHistoryPage;
