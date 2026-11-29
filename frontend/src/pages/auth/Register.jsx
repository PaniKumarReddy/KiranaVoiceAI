import {
  useState,
  useRef,
} from "react";

import {
  Link,
  useNavigate,
} from "react-router-dom";

import {
  UserRound,
  Phone,
  Mail,
  Store,
  ArrowRight,
  CircleAlert,
  Check,
  Languages,
} from "lucide-react";

import AuthLayout from "../../layouts/AuthLayout";

import FormInput from "../../components/common/FormInput";

import PasswordInput from "../../components/common/PasswordInput";

import Button from "../../components/common/Button";

import useAuth from "../../hooks/useAuth";
import useToast from "../../hooks/useToast";
import useLanguage from "../../hooks/useLanguage";

import {
  ROUTES,
} from "../../constants/routes";

import {
  validateRequired,
  validatePhone,
  validateEmail,
  validatePassword,
  validateConfirmPassword,
  validateMaxLength,
  hasValidationErrors,
} from "../../utils/validators";

import {
  getErrorMessage,
  getValidationErrors,
} from "../../utils/helpers";

export default function Register() {
  const navigate = useNavigate();

  const { register } = useAuth();

  const { success } = useToast();

  const {
    language,
    languages,
    t,
  } = useLanguage();

  const [form, setForm] = useState({
    fullName: "",
    phoneNumber: "",
    email: "",
    shopName: "",
    password: "",
    confirmPassword: "",
    preferredLanguage: language,
  });

  const [errors, setErrors] = useState({});

  const [serverError, setServerError] = useState("");

  const [submitting, setSubmitting] = useState(false);

  const submitLock = useRef(false);

  const handleChange = (event) => {
    const { name, value } = event.target;

    const nextValue =
      name === "phoneNumber"
        ? value.replace(/\D/g, "").slice(0, 10)
        : value;

    setForm((previous) => ({
      ...previous,
      [name]: nextValue,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: "",

      ...(name === "password"
        ? { confirmPassword: "" }
        : {}),
    }));

    setServerError("");
  };

  const selectLanguage = (preferredLanguage) => {
    setForm((previous) => ({
      ...previous,
      preferredLanguage,
    }));
  };

  const validateForm = () => {
    const nextErrors = {
      fullName:
        validateRequired(
          form.fullName.trim(),
          "Full name"
        ) ||
        validateMaxLength(
          form.fullName.trim(),
          100,
          "Full name"
        ),

      phoneNumber: validatePhone(
        form.phoneNumber,
        true
      ),

      email:
        validateEmail(form.email.trim(), false) ||
        validateMaxLength(
          form.email.trim(),
          255,
          "Email"
        ),

      shopName:
        validateRequired(
          form.shopName.trim(),
          "Shop name"
        ) ||
        validateMaxLength(
          form.shopName.trim(),
          150,
          "Shop name"
        ),

      password: validatePassword(form.password),

      confirmPassword: validateConfirmPassword(
        form.password,
        form.confirmPassword
      ),
    };

    if (!form.phoneNumber.trim()) {
      nextErrors.phoneNumber =
        "Mobile number is required.";
    }

    if (!form.confirmPassword) {
      nextErrors.confirmPassword =
        "Please confirm your password.";
    }

    setErrors(nextErrors);

    return !hasValidationErrors(nextErrors);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submitLock.current) return;

    if (!validateForm()) return;

    submitLock.current = true;

    setSubmitting(true);
    setServerError("");

    try {
      const payload = {
        fullName: form.fullName.trim(),

        phoneNumber: form.phoneNumber.trim(),

        email: form.email.trim() || null,

        shopName: form.shopName.trim(),

        password: form.password,

        preferredLanguage:
          form.preferredLanguage,
      };

      await register(payload);

      success(
        "Your account and shop have been created successfully!"
      );

      navigate(ROUTES.DASHBOARD, {
        replace: true,
      });
    } catch (error) {
      const validationErrors =
        getValidationErrors(error);

      setErrors((previous) => ({
        ...previous,
        ...validationErrors,
      }));

      setServerError(
        getErrorMessage(
          error,
          "Unable to create your account."
        )
      );
    } finally {
      submitLock.current = false;
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout variant="register">
      <div className="auth-form-card auth-form-card--register">
        <div className="auth-form-heading">
          <span className="auth-form-kicker">
            START YOUR BUSINESS JOURNEY
          </span>

          <h2>
            {t("auth.startJourney", {
              defaultValue: "Start your journey",
            })}
          </h2>

          <p>
            {t("auth.registerSubtitle", {
              defaultValue:
                "Create your account and manage your shop smarter.",
            })}
          </p>
        </div>

        {serverError && (
          <div
            className="auth-error-banner"
            role="alert"
          >
            <CircleAlert size={20} />

            <span>{serverError}</span>
          </div>
        )}

        <form
          className="auth-form"
          onSubmit={handleSubmit}
          noValidate
        >
          <div className="auth-form-grid">
            <FormInput
              label={t("auth.fullName")}
              name="fullName"
              value={form.fullName}
              onChange={handleChange}
              placeholder="Enter your full name"
              icon={UserRound}
              error={errors.fullName}
              autoComplete="name"
              maxLength={100}
              disabled={submitting}
              required
            />

            <FormInput
              label={t("auth.phoneNumber")}
              name="phoneNumber"
              type="tel"
              value={form.phoneNumber}
              onChange={handleChange}
              placeholder="10-digit mobile number"
              icon={Phone}
              error={errors.phoneNumber}
              autoComplete="tel-national"
              inputMode="numeric"
              maxLength={10}
              disabled={submitting}
              required
            />

            <FormInput
              label={t("auth.email")}
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="Enter your email"
              icon={Mail}
              error={errors.email}
              autoComplete="email"
              maxLength={255}
              disabled={submitting}
            />

            <FormInput
              label={t("auth.shopName")}
              name="shopName"
              value={form.shopName}
              onChange={handleChange}
              placeholder="Enter your shop name"
              icon={Store}
              error={errors.shopName}
              autoComplete="organization"
              maxLength={150}
              disabled={submitting}
              required
            />

            <PasswordInput
              label={t("auth.password")}
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Create a password"
              error={errors.password}
              autoComplete="new-password"
              maxLength={72}
              disabled={submitting}
              required
            />

            <PasswordInput
              label={t("auth.confirmPassword")}
              name="confirmPassword"
              value={form.confirmPassword}
              onChange={handleChange}
              placeholder="Confirm your password"
              error={errors.confirmPassword}
              autoComplete="new-password"
              maxLength={72}
              disabled={submitting}
              required
            />
          </div>

          <div className="auth-password-hint">
            <Check size={15} />

            <span>
              Use at least 8 characters for your password.
            </span>
          </div>

          <fieldset
            className="auth-language-field"
            disabled={submitting}
          >
            <legend>
              <Languages size={17} />

              Preferred language
            </legend>

            <p>
              Choose your preferred application and voice
              assistant language.
            </p>

            <div className="auth-language-options">
              {languages.map((item) => (
                <label
                  key={item.value}
                  className={[
                    "auth-language-option",

                    form.preferredLanguage === item.value
                      ? "auth-language-option--selected"
                      : "",
                  ].filter(Boolean).join(" ")}
                >
                  <input
                    type="radio"
                    name="preferredLanguage"
                    value={item.value}
                    checked={
                      form.preferredLanguage === item.value
                    }
                    onChange={() =>
                      selectLanguage(item.value)
                    }
                  />

                  <span lang={item.i18nCode}>
                    {item.nativeName}
                  </span>

                  {form.preferredLanguage === item.value && (
                    <Check size={14} />
                  )}
                </label>
              ))}
            </div>
          </fieldset>

          <Button
            type="submit"
            size="lg"
            fullWidth
            loading={submitting}
            loadingText={t("common.loading")}
            rightIcon={ArrowRight}
          >
            {t("auth.createAccount", {
              defaultValue: "Create account",
            })}
          </Button>
        </form>

        <div className="auth-account-link">
          <span>Already have an account?</span>

          <Link to={ROUTES.LOGIN}>
            {t("auth.login")}
          </Link>
        </div>

        <p className="auth-bottom-note">
          Your first shop will be created automatically.
        </p>
      </div>
    </AuthLayout>
  );
}