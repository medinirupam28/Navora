import { useEffect, useState } from "react";

import AuthForm from "../components/AuthForm";
import useAuth from "../hooks/useAuth";
import { navigate } from "../lib/router";

const RegisterPage = () => {
  const { register, isAuthenticated, isLoading } = useAuth();
  const [formState, setFormState] = useState({
    name: "",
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
      await register(formState);
      navigate("/account", { replace: true });
    } catch (submissionError) {
      setError(submissionError.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthForm
      title="Create your admin entry point"
      eyebrow="Register"
      intro="Spin up a new account, land in the protected area immediately, and keep that session available on refresh."
      formState={formState}
      onChange={handleChange}
      onSubmit={handleSubmit}
      submitLabel="Register"
      error={error}
      isSubmitting={isSubmitting}
      isRegister
      footerPrompt="Already have an account?"
      footerAction="Sign in"
      onFooterClick={() => navigate("/login")}
    />
  );
};

export default RegisterPage;
