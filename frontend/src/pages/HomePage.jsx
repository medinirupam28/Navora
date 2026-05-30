import { useEffect, useState } from "react";

import AppLink from "../components/AppLink";
import ProductCard from "../components/ProductCard";
import { productApi } from "../lib/api";
import { buildPath, navigate } from "../lib/router";

const HomePage = () => {
  const [searchValue, setSearchValue] = useState("");
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    const loadHome = async () => {
      setIsLoading(true);
      setError("");

      try {
        const [featuredResponse, categoriesResponse] = await Promise.all([
          productApi.list({ limit: 4, sort: "rating-desc" }),
          productApi.getCategories(),
        ]);

        if (ignore) {
          return;
        }

        setFeaturedProducts(featuredResponse.products);
        setCategories(categoriesResponse.categories);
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

    loadHome();

    return () => {
      ignore = true;
    };
  }, []);

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    navigate(buildPath("/products", { q: searchValue }));
  };

  return (
    <div className="page-stack">
      <section className="hero-panel">
        <div className="hero-panel__copy">
          <p className="eyebrow">Product Discovery</p>
          <h1>Find the gear that feels considered before it ever hits the cart.</h1>
          <p className="hero-panel__text">
            Browse a polished catalog, filter by category, drill into product detail, and move through the collection with fast Mongo-backed search.
          </p>

          <form className="hero-search" onSubmit={handleSearchSubmit}>
            <input
              type="search"
              value={searchValue}
              onChange={(event) => setSearchValue(event.target.value)}
              placeholder="Search headphones, lighting, workspace..."
            />
            <button className="primary-button" type="submit">
              Explore catalog
            </button>
          </form>

          <div className="stat-row">
            <div className="stat-card">
              <strong>{categories.length || "0"}</strong>
              <span>curated categories</span>
            </div>
            <div className="stat-card">
              <strong>Search API</strong>
              <span>fast query-based discovery</span>
            </div>
            <div className="stat-card">
              <strong>MongoDB</strong>
              <span>live inventory storage</span>
            </div>
          </div>
        </div>

        <div className="hero-panel__visual">
          <div className="floating-card">
            <p className="floating-card__label">Featured collection</p>
            <h2>Dark, tactile, and ready to browse</h2>
            <p>
              The storefront ships with seeded products so the browsing experience feels alive from the first load.
            </p>
            <AppLink className="secondary-link" to="/products">
              Browse all products
            </AppLink>
          </div>
        </div>
      </section>

      <section className="section-block">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Categories</p>
            <h2>Jump straight into a lane</h2>
          </div>
          <AppLink className="secondary-link" to="/products">
            Full catalog
          </AppLink>
        </div>

        <div className="category-strip">
          {categories.map((category) => (
            <button
              key={category.name}
              className="category-pill"
              type="button"
              onClick={() => navigate(buildPath("/products", { category: category.name }))}
            >
              <span>{category.name}</span>
              <small>{category.count} products</small>
            </button>
          ))}
        </div>
      </section>

      <section className="section-block">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Top Rated</p>
            <h2>Featured products</h2>
          </div>
        </div>

        {isLoading ? <p className="section-message">Loading featured products...</p> : null}
        {error ? <p className="form-message form-message--error">{error}</p> : null}

        <div className="product-grid">
          {featuredProducts.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </section>
    </div>
  );
};

export default HomePage;
