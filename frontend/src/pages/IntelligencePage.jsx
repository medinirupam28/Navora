import { useEffect, useState } from "react";

import ProductCard from "../components/ProductCard";
import { intelligenceApi, productApi } from "../lib/api";

const IntelligencePage = () => {
  const [products, setProducts] = useState([]);
  const [assistantQuery, setAssistantQuery] = useState("laptop for coding under 70000");
  const [assistantResult, setAssistantResult] = useState(null);
  const [comparisonSelection, setComparisonSelection] = useState([]);
  const [comparisonResult, setComparisonResult] = useState(null);
  const [giftForm, setGiftForm] = useState({
    person: "engineering student",
    budget: "200",
    purpose: "birthday gift for focused study",
  });
  const [giftResult, setGiftResult] = useState(null);
  const [highlightProductId, setHighlightProductId] = useState("");
  const [highlightResult, setHighlightResult] = useState(null);
  const [goalForm, setGoalForm] = useState({
    goal: "I want to learn web development",
    budget: "900",
  });
  const [goalResult, setGoalResult] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    const loadProducts = async () => {
      setIsLoading(true);

      try {
        const response = await productApi.list({ limit: 100, sort: "rating-desc" });

        if (!ignore) {
          setProducts(response.products);
          setHighlightProductId(response.products[0]?._id || "");
          setComparisonSelection(response.products.slice(0, 2).map((product) => product._id));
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
  }, []);

  const runAssistant = async (event) => {
    event.preventDefault();
    setError("");
    try {
      setAssistantResult(await intelligenceApi.shoppingAssistant({ query: assistantQuery }));
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const toggleCompareSelection = (productId) => {
    setComparisonSelection((current) => {
      if (current.includes(productId)) {
        return current.filter((id) => id !== productId);
      }

      if (current.length >= 4) {
        return [...current.slice(1), productId];
      }

      return [...current, productId];
    });
  };

  const runComparison = async () => {
    setError("");
    try {
      setComparisonResult(
        await intelligenceApi.compareProducts({ productIds: comparisonSelection }),
      );
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const runGiftFinder = async (event) => {
    event.preventDefault();
    setError("");
    try {
      setGiftResult(await intelligenceApi.giftFinder(giftForm));
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const runHighlights = async () => {
    if (!highlightProductId) {
      return;
    }

    setError("");
    try {
      setHighlightResult(
        await intelligenceApi.productHighlights({ productId: highlightProductId }),
      );
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const runGoalShopping = async (event) => {
    event.preventDefault();
    setError("");
    try {
      setGoalResult(await intelligenceApi.goalShopping(goalForm));
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  return (
    <div className="page-stack">
      <section className="catalog-hero">
        <div>
          <p className="eyebrow">AI Commerce Intelligence</p>
          <h1>Make the catalog feel smarter than a traditional storefront</h1>
          <p className="hero-panel__text">
            These tools use the live product database to recommend, compare, explain, and assemble shopping plans around natural language goals.
          </p>
        </div>
      </section>

      {error ? <p className="form-message form-message--error">{error}</p> : null}
      {isLoading ? <p className="section-message">Loading intelligence workspace...</p> : null}

      <section className="ai-grid">
        <article className="section-block ai-panel">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Assistant</p>
              <h2>Natural language shopping</h2>
            </div>
          </div>
          <form className="admin-form" onSubmit={runAssistant}>
            <label className="field">
              <span>What are you looking for?</span>
              <textarea
                className="field__textarea"
                value={assistantQuery}
                onChange={(event) => setAssistantQuery(event.target.value)}
              />
            </label>
            <button className="primary-button" type="submit">
              Recommend products
            </button>
          </form>
          {assistantResult ? (
            <div className="ai-result">
              <p className="product-card__description">{assistantResult.analysis}</p>
              <div className="product-grid">
                {assistantResult.recommendations.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>
            </div>
          ) : null}
        </article>

        <article className="section-block ai-panel">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Comparison</p>
              <h2>Explain the tradeoffs</h2>
            </div>
          </div>
          <div className="compare-picker">
            {products.map((product) => (
              <button
                key={product._id}
                className={`compare-chip${comparisonSelection.includes(product._id) ? " compare-chip--active" : ""}`}
                type="button"
                onClick={() => toggleCompareSelection(product._id)}
              >
                {product.title}
              </button>
            ))}
          </div>
          <button className="primary-button" type="button" onClick={runComparison}>
            Compare selected
          </button>
          {comparisonResult ? (
            <div className="ai-result">
              <p className="product-card__description">{comparisonResult.narrative}</p>
              <div className="compare-picks">
                <div className="stat-card">
                  <strong>{comparisonResult.picks.bestValue?.title || "N/A"}</strong>
                  <span>best value</span>
                </div>
                <div className="stat-card">
                  <strong>{comparisonResult.picks.bestPerformance?.title || "N/A"}</strong>
                  <span>best performance</span>
                </div>
                <div className="stat-card">
                  <strong>{comparisonResult.picks.bestBeginner?.title || "N/A"}</strong>
                  <span>best beginner choice</span>
                </div>
                <div className="stat-card">
                  <strong>{comparisonResult.picks.bestPremium?.title || "N/A"}</strong>
                  <span>best premium choice</span>
                </div>
              </div>
            </div>
          ) : null}
        </article>

        <article className="section-block ai-panel">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Gift Finder</p>
              <h2>Find a strong gift match</h2>
            </div>
          </div>
          <form className="admin-form" onSubmit={runGiftFinder}>
            <div className="admin-form__grid">
              <label className="field">
                <span>Person</span>
                <input
                  value={giftForm.person}
                  onChange={(event) =>
                    setGiftForm((current) => ({ ...current, person: event.target.value }))
                  }
                />
              </label>
              <label className="field">
                <span>Budget</span>
                <input
                  value={giftForm.budget}
                  onChange={(event) =>
                    setGiftForm((current) => ({ ...current, budget: event.target.value }))
                  }
                />
              </label>
            </div>
            <label className="field">
              <span>Purpose</span>
              <textarea
                className="field__textarea"
                value={giftForm.purpose}
                onChange={(event) =>
                  setGiftForm((current) => ({ ...current, purpose: event.target.value }))
                }
              />
            </label>
            <button className="primary-button" type="submit">
              Find gifts
            </button>
          </form>
          {giftResult ? (
            <div className="product-grid">
              {giftResult.recommendations.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          ) : null}
        </article>

        <article className="section-block ai-panel">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Highlights</p>
              <h2>Explain strengths and weaknesses</h2>
            </div>
          </div>
          <div className="detail-actions">
            <label className="sort-field ai-select">
              <span>Product</span>
              <select
                value={highlightProductId}
                onChange={(event) => setHighlightProductId(event.target.value)}
              >
                {products.map((product) => (
                  <option key={product._id} value={product._id}>
                    {product.title}
                  </option>
                ))}
              </select>
            </label>
            <button className="primary-button" type="button" onClick={runHighlights}>
              Generate highlights
            </button>
          </div>
          {highlightResult ? (
            <div className="highlights-grid">
              <div className="stat-card">
                <strong>Strengths</strong>
                <ul className="status-list">
                  {highlightResult.highlights.strengths.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <div className="stat-card">
                <strong>Weaknesses</strong>
                <ul className="status-list">
                  {highlightResult.highlights.weaknesses.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <div className="stat-card">
                <strong>Best Use Cases</strong>
                <ul className="status-list">
                  {highlightResult.highlights.bestUseCases.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          ) : null}
        </article>

        <article className="section-block ai-panel ai-panel--full">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Goal Based Shopping</p>
              <h2>Assemble a full stack for a bigger ambition</h2>
            </div>
          </div>
          <form className="admin-form" onSubmit={runGoalShopping}>
            <div className="admin-form__grid">
              <label className="field">
                <span>Goal</span>
                <input
                  value={goalForm.goal}
                  onChange={(event) =>
                    setGoalForm((current) => ({ ...current, goal: event.target.value }))
                  }
                />
              </label>
              <label className="field">
                <span>Budget</span>
                <input
                  value={goalForm.budget}
                  onChange={(event) =>
                    setGoalForm((current) => ({ ...current, budget: event.target.value }))
                  }
                />
              </label>
            </div>
            <button className="primary-button" type="submit">
              Build my stack
            </button>
          </form>
          {goalResult ? (
            <div className="ai-result">
              <div className="section-heading">
                <div>
                  <h3>Total stack value</h3>
                  <p className="product-card__description">{goalResult.plan}</p>
                </div>
                <div className="order-card__summary">
                  <strong>${goalResult.totalPrice.toFixed(2)}</strong>
                  <span>recommended stack</span>
                </div>
              </div>
              <div className="product-grid">
                {goalResult.stack.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>
            </div>
          ) : null}
        </article>
      </section>
    </div>
  );
};

export default IntelligencePage;
