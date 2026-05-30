import { useEffect, useState } from "react";

import AuthForm from "../components/AuthForm";
import useAuth from "../hooks/useAuth";
import { navigate } from "../lib/router";

const LoginPage = () => {
  const { login, isAuthenticated, isLoading } = useAuth();
  const [formState, setFormState] = useState({
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      navigate("/account", { replace: true });
    }
  }, [isAuthenticated, isLoading]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormState((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      await login(formState);
      navigate("/account", { replace: true });
    } catch (submissionError) {
      setError(submissionError.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthForm
      title="Welcome back to your commerce cockpit"
      eyebrow="Sign in"
      intro="Access your account, keep your session alive after refresh, and manage the app from a protected workspace."
      formState={formState}
      onChange={handleChange}
      onSubmit={handleSubmit}
      submitLabel="Login"
      error={error}
      isSubmitting={isSubmitting}
      footerPrompt="Need an account?"
      footerAction="Create one"
      onFooterClick={() => navigate("/register")}
    />
  );
};

export default LoginPage;
