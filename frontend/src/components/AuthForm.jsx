const AuthForm = ({
  title,
  eyebrow,
  intro,
  formState,
  onChange,
  onSubmit,
  submitLabel,
  error,
  isSubmitting,
  isRegister = false,
  footerPrompt,
  footerAction,
  onFooterClick,
}) => (
  <section className="auth-shell">
    <div className="auth-shell__panel auth-shell__panel--brand">
      <p className="eyebrow">{eyebrow}</p>
      <h1>{title}</h1>
      <p className="auth-shell__intro">{intro}</p>
      <div className="brand-note">
        <span className="brand-note__chip">JWT</span>
        <span className="brand-note__chip">MongoDB</span>
        <span className="brand-note__chip">Persistent Session</span>
      </div>
    </div>

    <div className="auth-shell__panel auth-shell__panel--form">
      <form className="auth-form" onSubmit={onSubmit}>
        {isRegister ? (
          <label className="field">
            <span>Name</span>
            <input
              type="text"
              name="name"
              value={formState.name}
              onChange={onChange}
              placeholder="Jordan Lee"
              autoComplete="name"
              required
            />
          </label>
        ) : null}

        <label className="field">
          <span>Email</span>
          <input
            type="email"
            name="email"
            value={formState.email}
            onChange={onChange}
            placeholder="you@example.com"
            autoComplete="email"
            required
          />
        </label>

        <label className="field">
          <span>Password</span>
          <input
            type="password"
            name="password"
            value={formState.password}
            onChange={onChange}
            placeholder="At least 6 characters"
            autoComplete={isRegister ? "new-password" : "current-password"}
            minLength="6"
            required
          />
        </label>

        {error ? <p className="form-message form-message--error">{error}</p> : null}

        <button className="primary-button" type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Please wait..." : submitLabel}
        </button>
      </form>

      <p className="auth-switch">
        {footerPrompt}{" "}
        <button className="text-button" type="button" onClick={onFooterClick}>
          {footerAction}
        </button>
      </p>
    </div>
  </section>
);

export default AuthForm;
