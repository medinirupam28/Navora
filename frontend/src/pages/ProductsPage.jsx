import { startTransition, useDeferredValue, useEffect, useState } from "react";

import ProductCard from "../components/ProductCard";
import { productApi } from "../lib/api";
import { buildPath, navigate, useLocationState } from "../lib/router";

const ProductsPage = () => {
  const { search, searchParams } = useLocationState();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchValue, setSearchValue] = useState(searchParams.get("q") || "");
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get("category") || "");
  const [sortValue, setSortValue] = useState(searchParams.get("sort") || "newest");
  const deferredSearch = useDeferredValue(searchValue);

  useEffect(() => {
    const params = new URLSearchParams(search);

    startTransition(() => {
      setSearchValue(params.get("q") || "");
      setSelectedCategory(params.get("category") || "");
      setSortValue(params.get("sort") || "newest");
    });
  }, [search]);

  useEffect(() => {
    let ignore = false;

    const loadCategories = async () => {
      try {
        const response = await productApi.getCategories();

        if (!ignore) {
          setCategories(response.categories);
        }
      } catch (loadError) {
        if (!ignore) {
          setError(loadError.message);
        }
      }
    };

    loadCategories();

    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    const nextPath = buildPath("/products", {
      q: deferredSearch,
      category: selectedCategory,
      sort: sortValue === "newest" ? "" : sortValue,
    });

    const timer = window.setTimeout(() => {
      navigate(nextPath, { replace: true });
    }, 140);

    return () => window.clearTimeout(timer);
  }, [deferredSearch, selectedCategory, sortValue]);

  useEffect(() => {
    let ignore = false;

    const loadProducts = async () => {
      setIsLoading(true);
      setError("");

      try {
        const query = {
          q: deferredSearch,
          category: selectedCategory,
          sort: sortValue,
        };

        const response = deferredSearch
          ? await productApi.search(query)
          : await productApi.list(query);

        if (!ignore) {
          setProducts(response.products);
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

    loadProducts();

    return () => {
      ignore = true;
    };
  }, [deferredSearch, selectedCategory, sortValue]);

  const clearFilters = () => {
    startTransition(() => {
      setSearchValue("");
      setSelectedCategory("");
      setSortValue("newest");
    });
  };

  return (
    <div className="page-stack">
      <section className="catalog-hero">
        <div>
          <p className="eyebrow">Catalog</p>
          <h1>Browse the full collection</h1>
          <p className="hero-panel__text">
            Search by keyword, slice by category, and move from inspiration to specifics without losing momentum.
          </p>
        </div>
      </section>

      <section className="filters-panel">
        <div className="filters-panel__top">
          <label className="search-field">
            <span className="sr-only">Search products</span>
            <input
              type="search"
              value={searchValue}
              onChange={(event) => setSearchValue(event.target.value)}
              placeholder="Search titles, tags, categories..."
            />
          </label>

          <label className="sort-field">
            <span>Sort</span>
            <select value={sortValue} onChange={(event) => setSortValue(event.target.value)}>
              <option value="newest">Newest</option>
              <option value="rating-desc">Top rated</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
              <option value="title-asc">Title: A to Z</option>
            </select>
          </label>

          <button className="ghost-button" type="button" onClick={clearFilters}>
            Reset filters
          </button>
        </div>

        <div className="category-strip">
          <button
            className={`category-pill${selectedCategory === "" ? " category-pill--active" : ""}`}
            type="button"
            onClick={() => setSelectedCategory("")}
          >
            <span>All categories</span>
            <small>{categories.reduce((total, item) => total + item.count, 0)} products</small>
          </button>

          {categories.map((category) => (
            <button
              key={category.name}
              className={`category-pill${selectedCategory === category.name ? " category-pill--active" : ""}`}
              type="button"
              onClick={() => setSelectedCategory(category.name)}
            >
              <span>{category.name}</span>
              <small>{category.count} products</small>
            </button>
          ))}
        </div>
      </section>

      <section className="section-block section-block--dense">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Results</p>
            <h2>{products.length} products surfaced</h2>
          </div>
          <p className="section-note">
            {deferredSearch ? `Searching for "${deferredSearch}"` : "Browsing the full catalog"}
            {selectedCategory ? ` in ${selectedCategory}` : ""}
          </p>
        </div>

        {isLoading ? <p className="section-message">Searching the catalog...</p> : null}
        {error ? <p className="form-message form-message--error">{error}</p> : null}
        {!isLoading && !error && products.length === 0 ? (
          <div className="empty-state">
            <h3>No products matched that filter set.</h3>
            <p>Try widening the search or clearing one of the category constraints.</p>
          </div>
        ) : null}

        <div className="product-grid">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </section>
    </div>
  );
};

export default ProductsPage;
