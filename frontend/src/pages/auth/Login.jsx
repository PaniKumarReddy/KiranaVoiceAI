import {
  useState,
  useRef,
} from "react";

import {
  Link,
  useNavigate,
  useLocation,
} from "react-router-dom";

import {
  UserRound,
  ArrowRight,
  CircleAlert,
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
  isValidEmail,
  isValidPhone,
} from "../../utils/validators";

import {
  getErrorMessage,
  getValidationErrors,
} from "../../utils/helpers";

const INITIAL_FORM = {
  identifier: "",
  password: "",
};

export default function Login() {
  const navigate = useNavigate();

  const location = useLocation();

  const { login } = useAuth();

  const { success } = useToast();

  const { t } = useLanguage();

  const [form, setForm] = useState(INITIAL_FORM);

  const [errors, setErrors] = useState({});

  const [serverError, setServerError] = useState("");

  const [submitting, setSubmitting] = useState(false);

  const submitLock = useRef(false);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: "",
    }));

    setServerError("");
  };

  const validateForm = () => {
    const nextErrors = {};

    const identifier = form.identifier.trim();

    if (!identifier) {
      nextErrors.identifier =
        "Enter your email or mobile number.";
    } else if (
      !isValidEmail(identifier) &&
      !isValidPhone(identifier)
    ) {
      nextErrors.identifier =
        "Enter a valid email or 10-digit mobile number.";
    }

    if (!form.password) {
      nextErrors.password =
        "Enter your password.";
    } else if (
      new TextEncoder().encode(form.password).length > 72
    ) {
      nextErrors.password =
        "Password exceeds the maximum allowed length.";
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submitLock.current) return;

    if (!validateForm()) return;

    submitLock.current = true;

    setSubmitting(true);
    setServerError("");

    try {
      const response = await login({
        identifier: form.identifier.trim(),
        password: form.password,
      });

      success(
        `Welcome back, ${response.user.fullName}!`
      );

      const from = location.state?.from;

      const validPath =
        typeof from?.pathname === "string" &&
        from.pathname.startsWith("/") &&
        !from.pathname.startsWith("//") &&
        ![
          ROUTES.LOGIN,
          ROUTES.REGISTER,
          ROUTES.HOME,
        ].includes(from.pathname);

      const destination = validPath
        ? {
            pathname: from.pathname,
            search: from.search || "",
            hash: from.hash || "",
          }
        : ROUTES.DASHBOARD;

      navigate(destination, {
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
          "Unable to sign in. Please try again."
        )
      );
    } finally {
      submitLock.current = false;
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout variant="login">
      <div className="auth-form-card">
        <div className="auth-form-heading">
          <span className="auth-form-kicker">
            YOUR BUSINESS WORKSPACE
          </span>

          <h2>
            {t("auth.welcomeBack", {
              defaultValue: "Welcome back",
            })}
          </h2>

          <p>
            {t("auth.loginSubtitle", {
              defaultValue:
                "Sign in to manage your shop and grow your business.",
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
          <FormInput
            label={t("auth.identifier", {
              defaultValue: "Email or mobile number",
            })}
            name="identifier"
            value={form.identifier}
            onChange={handleChange}
            placeholder={t("auth.identifierPlaceholder", {
              defaultValue: "Enter email or mobile number",
            })}
            icon={UserRound}
            error={errors.identifier}
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={255}
            disabled={submitting}
            required
          />

          <PasswordInput
            label={t("auth.password")}
            name="password"
            value={form.password}
            onChange={handleChange}
            placeholder={t("auth.passwordPlaceholder", {
              defaultValue: "Enter your password",
            })}
            error={errors.password}
            autoComplete="current-password"
            maxLength={72}
            disabled={submitting}
            required
          />

          <Button
            type="submit"
            fullWidth
            size="lg"
            loading={submitting}
            loadingText={t("common.loading")}
            rightIcon={ArrowRight}
          >
            {t("auth.login")}
          </Button>
        </form>

        <div className="auth-divider">
          <span />
          <p>NEW TO KIRANAVOICE?</p>
          <span />
        </div>

        <Link
          to={ROUTES.REGISTER}
          className="auth-secondary-link"
        >
          {t("auth.createAccount", {
            defaultValue: "Create your free account",
          })}

          <ArrowRight size={17} />
        </Link>

        <p className="auth-bottom-note">
          Start managing your business with your voice.
        </p>
      </div>
    </AuthLayout>
  );
}