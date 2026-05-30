import { startTransition, useEffect, useState } from "react";

import useAuth from "../hooks/useAuth";
import { commerceApi, orderApi } from "../lib/api";
import CommerceContext from "./commerce-context";

const emptyCart = {
  items: [],
  itemCount: 0,
  subtotal: 0,
};

const emptyWishlist = {
  items: [],
  count: 0,
};

const CommerceProvider = ({ children }) => {
  const { isAuthenticated, isLoading: isAuthLoading, token } = useAuth();
  const [cart, setCart] = useState(emptyCart);
  const [wishlist, setWishlist] = useState(emptyWishlist);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const loadCommerce = async () => {
      if (!isAuthenticated || !token) {
        startTransition(() => {
          setCart(emptyCart);
          setWishlist(emptyWishlist);
          setIsLoading(false);
        });
        return;
      }

      setIsLoading(true);

      try {
        const snapshot = await commerceApi.getSnapshot(token);
        startTransition(() => {
          setCart(snapshot.cart);
          setWishlist(snapshot.wishlist);
        });
      } catch {
        startTransition(() => {
          setCart(emptyCart);
          setWishlist(emptyWishlist);
        });
      } finally {
        setIsLoading(false);
      }
    };

    if (!isAuthLoading) {
      loadCommerce();
    }
  }, [isAuthenticated, isAuthLoading, token]);

  const requireToken = () => {
    if (!token) {
      throw new Error("Please log in to continue");
    }

    return token;
  };

  const addToCart = async (productId, quantity = 1) => {
    const authToken = requireToken();
    const nextCart = await commerceApi.addToCart(authToken, { productId, quantity });
    startTransition(() => {
      setCart(nextCart);
    });
    return nextCart;
  };

  const updateCartQuantity = async (productId, quantity) => {
    const authToken = requireToken();
    const nextCart = await commerceApi.updateCartQuantity(authToken, productId, { quantity });
    startTransition(() => {
      setCart(nextCart);
    });
    return nextCart;
  };

  const removeFromCart = async (productId) => {
    const authToken = requireToken();
    const nextCart = await commerceApi.removeFromCart(authToken, productId);
    startTransition(() => {
      setCart(nextCart);
    });
    return nextCart;
  };

  const addToWishlist = async (productId) => {
    const authToken = requireToken();
    const nextWishlist = await commerceApi.addToWishlist(authToken, { productId });
    startTransition(() => {
      setWishlist(nextWishlist);
    });
    return nextWishlist;
  };

  const removeFromWishlist = async (productId) => {
    const authToken = requireToken();
    const nextWishlist = await commerceApi.removeFromWishlist(authToken, productId);
    startTransition(() => {
      setWishlist(nextWishlist);
    });
    return nextWishlist;
  };

  const placeOrder = async () => {
    const authToken = requireToken();
    const order = await orderApi.placeOrder(authToken);
    startTransition(() => {
      setCart(emptyCart);
    });
    return order;
  };

  const getOrderHistory = async () => {
    const authToken = requireToken();
    return orderApi.getHistory(authToken);
  };

  const getOrderDetails = async (orderId) => {
    const authToken = requireToken();
    return orderApi.getDetails(authToken, orderId);
  };

  const isInWishlist = (productId) =>
    wishlist.items.some((item) => item.product?._id === productId);

  return (
    <CommerceContext.Provider
      value={{
        cart,
        wishlist,
        isLoading,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        addToWishlist,
        removeFromWishlist,
        placeOrder,
        getOrderHistory,
        getOrderDetails,
        isInWishlist,
      }}
    >
      {children}
    </CommerceContext.Provider>
  );
};

export { CommerceProvider };
