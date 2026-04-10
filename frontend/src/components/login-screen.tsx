const errorMessages: Record<string, string> = {
  invalid_credentials: "The admin password is incorrect.",
  session_required: "Enter the admin password to access your shop workspace.",
  auth_not_configured:
    "This deployment is missing admin auth settings. Add ADMIN_WORKSPACE_SLUG, ADMIN_EMAIL, ADMIN_PASSWORD, and SESSION_SECRET."
};

type LoginScreenProps = {
  errorKey?: string;
};

export function LoginScreen({ errorKey }: LoginScreenProps) {
  const errorMessage = errorKey ? errorMessages[errorKey] : null;

  return (
    <main className="login-shell">
      <section className="login-panel">
        <div className="hero-copy">
          <p className="eyebrow">Retail ERP CRM</p>
          <h1>Billing, udhaar, stock, and daily control for small retail shops</h1>
          <p>
            This build is optimized for real owner workflows: create bills fast, track ledger
            balances, update stock, and run the day from one simple admin console.
          </p>
        </div>

        <form action="/api/auth/login" method="post" className="login-form">
          <label>
            <span>Admin Name</span>
            <input name="displayName" type="text" placeholder="Sonia Admin" />
          </label>

          <label>
            <span>Password</span>
            <input name="password" type="password" placeholder="Admin password" required />
          </label>

          {errorMessage ? <p className="form-error">{errorMessage}</p> : null}

          <button type="submit" className="primary-button">
            Enter admin console
          </button>

          <p className="form-note">
            This deployment uses one admin account configured in environment variables. Shop data
            is still saved only in this browser on this device.
          </p>
        </form>
      </section>
    </main>
  );
}
