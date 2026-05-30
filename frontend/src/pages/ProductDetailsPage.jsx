import { useEffect, useState } from "react";

import AppLink from "../components/AppLink";
import ProductCard from "../components/ProductCard";
import ProductQuickActions from "../components/ProductQuickActions";
import { productApi } from "../lib/api";
import { buildPath } from "../lib/router";

const ProductDetailsPage = ({ productId }) => {
  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    const loadProduct = async () => {
      setIsLoading(true);
      setError("");

      try {
        const productResponse = await productApi.getById(productId);

        if (ignore) {
          return;
        }

        setProduct(productResponse);

        const relatedResponse = await productApi.list({
          category: productResponse.category,
          sort: "rating-desc",
          limit: 4,
        });

        if (!ignore) {
          setRelatedProducts(
            relatedResponse.products.filter((relatedProduct) => relatedProduct._id !== productResponse._id),
          );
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

    loadProduct();

    return () => {
      ignore = true;
    };
  }, [productId]);

  if (isLoading) {
    return (
      <section className="section-block">
        <p className="section-message">Loading product detail...</p>
      </section>
    );
  }

  if (error || !product) {
    return (
      <section className="section-block">
        <p className="form-message form-message--error">{error || "Product not found"}</p>
      </section>
    );
  }

  return (
    <div className="page-stack">
      <section className="product-detail">
        <div className="product-detail__image-frame">
          <img className="product-detail__image" src={product.image} alt={product.title} />
        </div>

        <div className="product-detail__content">
          <div className="product-detail__meta">
            <span className="badge">{product.category}</span>
            <span className="product-detail__rating">{product.rating.toFixed(1)} / 5 rating</span>
          </div>

          <h1>{product.title}</h1>
          <p className="product-detail__description">{product.description}</p>

          <div className="product-detail__price-row">
            <strong>${product.price.toFixed(2)}</strong>
            <span>{product.stock > 0 ? `${product.stock} units available` : "Currently sold out"}</span>
          </div>

          <div className="tag-row">
            {product.tags.map((tag) => (
              <AppLink
                key={tag}
                className="tag-chip"
                to={buildPath("/products", { q: tag, category: product.category })}
              >
                {tag}
              </AppLink>
            ))}
          </div>

          <ProductQuickActions product={product} />

          <div className="detail-actions">
            <AppLink className="primary-link" to={buildPath("/products", { category: product.category })}>
              More in {product.category}
            </AppLink>
            <AppLink className="secondary-link" to="/products">
              Back to catalog
            </AppLink>
          </div>
        </div>
      </section>

      <section className="section-block">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Related</p>
            <h2>Keep browsing</h2>
          </div>
        </div>

        <div className="product-grid">
          {relatedProducts.map((relatedProduct) => (
            <ProductCard key={relatedProduct._id} product={relatedProduct} compact />
          ))}
        </div>
      </section>
    </div>
  );
};

export default ProductDetailsPage;
