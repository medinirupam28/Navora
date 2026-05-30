import { useState } from "react";

import useAuth from "../hooks/useAuth";
import useCommerce from "../hooks/useCommerce";
import { navigate } from "../lib/router";

const ProductQuickActions = ({ product, showWishlist = true, compact = false }) => {
  const { isAuthenticated } = useAuth();
  const {
    addToCart,
    addToWishlist,
    removeFromWishlist,
    isInWishlist,
  } = useCommerce();
  const [isWorking, setIsWorking] = useState(false);
  const [message, setMessage] = useState("");

  const requireAuth = () => {
    if (!isAuthenticated) {
      navigate("/login");
      return false;
    }

    return true;
  };

  const handleAddToCart = async () => {
    if (!requireAuth()) {
      return;
    }

    setIsWorking(true);
    setMessage("");

    try {
      await addToCart(product._id, 1);
      setMessage("Added to cart");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setIsWorking(false);
    }
  };

  const handleWishlistToggle = async () => {
    if (!requireAuth()) {
      return;
    }

    setIsWorking(true);
    setMessage("");

    try {
      if (isInWishlist(product._id)) {
        await removeFromWishlist(product._id);
        setMessage("Removed from wishlist");
      } else {
        await addToWishlist(product._id);
        setMessage("Saved to wishlist");
      }
    } catch (error) {
      setMessage(error.message);
    } finally {
      setIsWorking(false);
    }
  };

  return (
    <div className={`quick-actions${compact ? " quick-actions--compact" : ""}`}>
      <button
        className="primary-button quick-actions__button"
        type="button"
        disabled={isWorking || product.stock < 1}
        onClick={handleAddToCart}
      >
        {product.stock < 1 ? "Sold out" : "Add to cart"}
      </button>

      {showWishlist ? (
        <button
          className={`ghost-button quick-actions__button${isInWishlist(product._id) ? " ghost-button--active" : ""}`}
          type="button"
          disabled={isWorking}
          onClick={handleWishlistToggle}
        >
          {isInWishlist(product._id) ? "Wishlisted" : "Wishlist"}
        </button>
      ) : null}

      {message ? <p className="inline-message">{message}</p> : null}
    </div>
  );
};

export default ProductQuickActions;
