import { useEffect, useState } from "react";

import AppLink from "../components/AppLink";
import useCommerce from "../hooks/useCommerce";

const OrderDetailsPage = ({ orderId }) => {
  const { getOrderDetails } = useCommerce();
  const [order, setOrder] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    const loadOrder = async () => {
      setIsLoading(true);
      setError("");

      try {
        const response = await getOrderDetails(orderId);

        if (!ignore) {
          setOrder(response);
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

    loadOrder();

    return () => {
      ignore = true;
    };
  }, [getOrderDetails, orderId]);

  if (isLoading) {
    return (
      <section className="section-block">
        <p className="section-message">Loading order details...</p>
      </section>
    );
  }

  if (error || !order) {
    return (
      <section className="section-block">
        <p className="form-message form-message--error">{error || "Order not found"}</p>
      </section>
    );
  }

  return (
    <div className="page-stack">
      <section className="section-block">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Order Details</p>
            <h1>Order #{order._id.slice(-8).toUpperCase()}</h1>
            <p className="hero-panel__text">
              Placed on {new Date(order.placedAt).toLocaleString()}
            </p>
          </div>
          <div className="order-card__summary">
            <strong>${order.subtotal.toFixed(2)}</strong>
            <span>{order.itemCount} items</span>
          </div>
        </div>

        <div className="cart-items">
          {order.items.map((item) => (
            <article key={`${order._id}-${item.product}`} className="cart-item">
              <img className="cart-item__image" src={item.image} alt={item.title} />
              <div className="cart-item__content">
                <div className="cart-item__header">
                  <div>
                    <p className="badge badge--ghost">{item.category}</p>
                    <h3>{item.title}</h3>
                  </div>
                  <span className="badge">Qty {item.quantity}</span>
                </div>
                <div className="cart-item__pricing">
                  <strong>${(item.price * item.quantity).toFixed(2)}</strong>
                  <span>${item.price.toFixed(2)} each</span>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="detail-actions">
          <AppLink className="secondary-link" to="/orders">
            Back to history
          </AppLink>
          <AppLink className="primary-link" to="/products">
            Continue shopping
          </AppLink>
        </div>
      </section>
    </div>
  );
};

export default OrderDetailsPage;
