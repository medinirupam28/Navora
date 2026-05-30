import { useState } from "react";

import AppLink from "../components/AppLink";
import useCommerce from "../hooks/useCommerce";

const WishlistPage = () => {
  const { wishlist, addToCart, removeFromWishlist } = useCommerce();
  const [message, setMessage] = useState("");

  const handleMoveToCart = async (productId) => {
    setMessage("");

    try {
      await addToCart(productId, 1);
      await removeFromWishlist(productId);
      setMessage("Moved to cart");
    } catch (error) {
      setMessage(error.message);
    }
  };

  const handleRemove = async (productId) => {
    setMessage("");

    try {
      await removeFromWishlist(productId);
    } catch (error) {
      setMessage(error.message);
    }
  };

  return (
    <div className="page-stack">
      <section className="catalog-hero">
        <div>
          <p className="eyebrow">Wishlist</p>
          <h1>Keep products parked for later</h1>
          <p className="hero-panel__text">
            Your saved list lives with your account, survives refresh, and can be moved into the cart whenever you are ready.
          </p>
        </div>
      </section>

      <section className="section-block">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Saved</p>
            <h2>{wishlist.count} items wishlisted</h2>
          </div>
        </div>

        {message ? <p className="form-message form-message--error">{message}</p> : null}

        {wishlist.items.length === 0 ? (
          <div className="empty-state">
            <h3>Your wishlist is empty.</h3>
            <p>Save products while browsing so they are easy to revisit later.</p>
            <AppLink className="primary-link" to="/products">
              Explore products
            </AppLink>
          </div>
        ) : (
          <div className="wishlist-grid">
            {wishlist.items.map((item) => (
              <article key={item.product._id} className="wishlist-card">
                <img className="wishlist-card__image" src={item.product.image} alt={item.product.title} />
                <div className="wishlist-card__content">
                  <p className="badge badge--ghost">{item.product.category}</p>
                  <h3>{item.product.title}</h3>
                  <p className="product-card__description">${item.product.price.toFixed(2)}</p>
                  <div className="detail-actions">
                    <button
                      className="primary-button"
                      type="button"
                      onClick={() => handleMoveToCart(item.product._id)}
                    >
                      Move to cart
                    </button>
                    <button
                      className="ghost-button"
                      type="button"
                      onClick={() => handleRemove(item.product._id)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default WishlistPage;
