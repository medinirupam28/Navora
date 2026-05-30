import { useState } from "react";

import AppLink from "../components/AppLink";
import useCommerce from "../hooks/useCommerce";
import { navigate } from "../lib/router";

const CartPage = () => {
  const {
    cart,
    updateCartQuantity,
    removeFromCart,
    placeOrder,
  } = useCommerce();
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);
  const [message, setMessage] = useState("");

  const handleQuantityChange = async (productId, quantity) => {
    setMessage("");

    try {
      await updateCartQuantity(productId, Number(quantity));
    } catch (error) {
      setMessage(error.message);
    }
  };

  const handleRemove = async (productId) => {
    setMessage("");

    try {
      await removeFromCart(productId);
    } catch (error) {
      setMessage(error.message);
    }
  };

  const handlePlaceOrder = async () => {
    setMessage("");
    setIsSubmittingOrder(true);

    try {
      const order = await placeOrder();
      navigate(`/orders/${order._id}`);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setIsSubmittingOrder(false);
    }
  };

  return (
    <div className="page-stack">
      <section className="catalog-hero">
        <div>
          <p className="eyebrow">Cart</p>
          <h1>Review your selected products</h1>
          <p className="hero-panel__text">
            Update quantities, remove items, and place an order that gets saved into your account history.
          </p>
        </div>
      </section>

      <section className="cart-layout">
        <div className="section-block">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Items</p>
              <h2>{cart.itemCount} units in your cart</h2>
            </div>
          </div>

          {message ? <p className="form-message form-message--error">{message}</p> : null}

          {cart.items.length === 0 ? (
            <div className="empty-state">
              <h3>Your cart is empty.</h3>
              <p>Browse the catalog and add a few products to start checkout.</p>
              <AppLink className="primary-link" to="/products">
                Browse catalog
              </AppLink>
            </div>
          ) : (
            <div className="cart-items">
              {cart.items.map((item) => (
                <article key={item.product._id} className="cart-item">
                  <img className="cart-item__image" src={item.product.image} alt={item.product.title} />

                  <div className="cart-item__content">
                    <div className="cart-item__header">
                      <div>
                        <p className="badge badge--ghost">{item.product.category}</p>
                        <h3>{item.product.title}</h3>
                      </div>
                      <button
                        className="text-button"
                        type="button"
                        onClick={() => handleRemove(item.product._id)}
                      >
                        Remove
                      </button>
                    </div>

                    <div className="cart-item__controls">
                      <label className="sort-field cart-item__quantity">
                        <span>Quantity</span>
                        <select
                          value={item.quantity}
                          onChange={(event) =>
                            handleQuantityChange(item.product._id, event.target.value)
                          }
                        >
                          {Array.from(
                            { length: Math.max(item.product.stock, item.quantity) },
                            (_, index) => index + 1,
                          ).map((value) => (
                            <option key={value} value={value}>
                              {value}
                            </option>
                          ))}
                        </select>
                      </label>

                      <div className="cart-item__pricing">
                        <strong>${item.lineTotal.toFixed(2)}</strong>
                        <span>${item.product.price.toFixed(2)} each</span>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        <aside className="section-block order-summary">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Summary</p>
              <h2>Ready to place</h2>
            </div>
          </div>

          <dl className="summary-list">
            <div>
              <dt>Items</dt>
              <dd>{cart.itemCount}</dd>
            </div>
            <div>
              <dt>Subtotal</dt>
              <dd>${cart.subtotal.toFixed(2)}</dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd>{cart.items.length > 0 ? "Ready for checkout" : "Awaiting items"}</dd>
            </div>
          </dl>

          <button
            className="primary-button order-summary__button"
            type="button"
            disabled={cart.items.length === 0 || isSubmittingOrder}
            onClick={handlePlaceOrder}
          >
            {isSubmittingOrder ? "Placing order..." : "Place order"}
          </button>

          <AppLink className="secondary-link" to="/wishlist">
            View wishlist
          </AppLink>
        </aside>
      </section>
    </div>
  );
};

export default CartPage;
