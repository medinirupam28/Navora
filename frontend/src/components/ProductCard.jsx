import AppLink from "./AppLink";
import ProductQuickActions from "./ProductQuickActions";

const ProductCard = ({ product, compact = false }) => (
  <article className={`product-card${compact ? " product-card--compact" : ""}`}>
    <AppLink className="product-card__image-wrap" to={`/products/${product._id}`}>
      <img
        className="product-card__image"
        src={product.image}
        alt={product.title}
        loading="lazy"
      />
    </AppLink>

    <div className="product-card__body">
      <div className="product-card__meta">
        <span className="badge badge--ghost">{product.category}</span>
        <span className="product-rating">{product.rating.toFixed(1)} ★</span>
      </div>

      <AppLink className="product-card__title" to={`/products/${product._id}`}>
        {product.title}
      </AppLink>

      <p className="product-card__description">{product.description}</p>

      <div className="product-card__footer">
        <div>
          <p className="product-card__price">${product.price.toFixed(2)}</p>
          <p className="product-card__stock">
            {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
          </p>
        </div>

        <AppLink className="secondary-link" to={`/products/${product._id}`}>
          View details
        </AppLink>
      </div>

      <ProductQuickActions compact={compact} product={product} />
    </div>
  </article>
);

export default ProductCard;
