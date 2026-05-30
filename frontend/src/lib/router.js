import { useSyncExternalStore } from "react";

const NAVIGATION_EVENT = "app:navigate";

const subscribe = (callback) => {
  window.addEventListener("popstate", callback);
  window.addEventListener(NAVIGATION_EVENT, callback);

  return () => {
    window.removeEventListener("popstate", callback);
    window.removeEventListener(NAVIGATION_EVENT, callback);
  };
};

const getSnapshot = () => `${window.location.pathname}${window.location.search}`;

const navigate = (pathname, options = {}) => {
  const { replace = false } = options;

  const currentPath = `${window.location.pathname}${window.location.search}`;

  if (currentPath === pathname) {
    return;
  }

  const updateHistory = replace ? window.history.replaceState : window.history.pushState;
  updateHistory.call(window.history, {}, "", pathname);
  window.dispatchEvent(new Event(NAVIGATION_EVENT));
};

const buildPath = (pathname, query = {}) => {
  const searchParams = new URLSearchParams();

  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      searchParams.set(key, value);
    }
  });

  const search = searchParams.toString();
  return search ? `${pathname}?${search}` : pathname;
};

const useLocationState = () => {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  const [pathname, search = ""] = snapshot.split("?");
  const prefixedSearch = search ? `?${search}` : "";

  return {
    pathname,
    search: prefixedSearch,
    searchParams: new URLSearchParams(prefixedSearch),
  };
};

export { buildPath, navigate, useLocationState };
