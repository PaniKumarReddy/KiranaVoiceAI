import { useState } from "react";

import { useNavigate } from "react-router-dom";

import {
  UserRound,
  Mail,
  Phone,
  ShieldCheck,
  CalendarDays,
  Languages,
  Store,
  RefreshCw,
  LogOut,
  LockKeyhole,
  CheckCircle2,
} from "lucide-react";

import PageHeader from "../../components/common/PageHeader";
import Button from "../../components/common/Button";
import ConfirmDialog from "../../components/common/ConfirmDialog";

import useAuth from "../../hooks/useAuth";
import useShop from "../../hooks/useShop";
import useLanguage from "../../hooks/useLanguage";
import useToast from "../../hooks/useToast";

import {
  formatDate,
  formatPhoneNumber,
  getInitials,
} from "../../utils/formatters";

import { ROUTES } from "../../constants/routes";

import "../../styles/settings.css";

function ProfileField({ icon: Icon, label, value }) {
  return (
    <div className="kv-settings-profile-field">
      <span className="kv-settings-field-icon">
        <Icon size={20} />
      </span>

      <div>
        <small>{label}</small>
        <strong>{value || "Not provided"}</strong>
      </div>
    </div>
  );
}

export default function Profile() {
  const navigate = useNavigate();

  const {
    user,
    refreshUser,
    logout,
  } = useAuth();

  const {
    activeShops,
    selectedShop,
  } = useShop();

  const { languageConfig } = useLanguage();

  const toast = useToast();

  const [refreshing, setRefreshing] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);

  const handleRefresh = async () => {
    if (refreshing) return;

    setRefreshing(true);

    try {
      await refreshUser();
      toast.success("Profile refreshed.");
    } catch (error) {
      toast.showApiError(
        error,
        "Unable to refresh profile."
      );
    } finally {
      setRefreshing(false);
    }
  };

  const handleLogout = () => {
    logout();

    navigate(ROUTES.LOGIN, {
      replace: true,
    });
  };

  return (
    <div className="kv-settings-page">
      <PageHeader
        eyebrow="YOUR ACCOUNT"
        title="My profile"
        description="View your account information and personal preferences."
        actions={
          <Button
            variant="outline"
            icon={RefreshCw}
            loading={refreshing}
            onClick={handleRefresh}
          >
            Refresh profile
          </Button>
        }
      />

      <section className="kv-settings-hero kv-settings-profile-hero">
        <div className="kv-settings-avatar">
          {getInitials(user?.fullName || "Owner")}
        </div>

        <div className="kv-settings-hero-content">
          <span>KIRANAVOICE AI ACCOUNT</span>

          <h2>{user?.fullName || "Shop owner"}</h2>

          <p>
            <ShieldCheck size={17} />
            Business owner
          </p>
        </div>

        {user?.active && (
          <div className="kv-settings-hero-status">
            <CheckCircle2 size={17} />
            Active account
          </div>
        )}
      </section>

      <div className="kv-settings-grid">
        <section className="kv-settings-card">
          <div className="kv-settings-card-heading">
            <div>
              <h2>Personal information</h2>

              <p>
                Information associated with your account.
              </p>
            </div>

            <UserRound size={24} />
          </div>

          <div className="kv-settings-profile-grid">
            <ProfileField
              icon={UserRound}
              label="Full name"
              value={user?.fullName}
            />

            <ProfileField
              icon={Phone}
              label="Phone number"
              value={
                user?.phoneNumber
                  ? formatPhoneNumber(user.phoneNumber)
                  : null
              }
            />

            <ProfileField
              icon={Mail}
              label="Email address"
              value={user?.email}
            />

            <ProfileField
              icon={CalendarDays}
              label="Member since"
              value={
                user?.createdAt
                  ? formatDate(user.createdAt)
                  : null
              }
            />

            <ProfileField
              icon={ShieldCheck}
              label="Account role"
              value="Shop owner"
            />

            <ProfileField
              icon={Languages}
              label="Preferred language"
              value={
                languageConfig?.nativeName ||
                "English"
              }
            />
          </div>

          <div className="kv-settings-note">
            <LockKeyhole size={19} />

            <p>
              Account identity information is currently
              read-only. You can update your preferred
              language from Language Settings.
            </p>
          </div>
        </section>

        <div className="kv-settings-side">
          <section className="kv-settings-card">
            <div className="kv-settings-card-heading">
              <div>
                <h2>Business workspace</h2>
                <p>Your connected shops.</p>
              </div>

              <Store size={23} />
            </div>

            <div className="kv-settings-metric">
              <span>Active shops</span>

              <strong>
                {activeShops?.length || 0}
              </strong>
            </div>

            <div className="kv-settings-current-shop">
              <Store size={21} />

              <div>
                <small>Current workspace</small>

                <strong>
                  {selectedShop?.shopName ||
                    "No shop selected"}
                </strong>
              </div>
            </div>

            <Button
              variant="outline"
              fullWidth
              icon={Store}
              onClick={() =>
                navigate(ROUTES.SHOP_SETTINGS)
              }
            >
              Manage shops
            </Button>
          </section>

          <section className="kv-settings-card">
            <div className="kv-settings-card-heading">
              <div>
                <h2>Language preference</h2>

                <p>
                  Choose your preferred language.
                </p>
              </div>

              <Languages size={23} />
            </div>

            <Button
              variant="outline"
              fullWidth
              icon={Languages}
              onClick={() =>
                navigate(ROUTES.LANGUAGE_SETTINGS)
              }
            >
              Language settings
            </Button>
          </section>

          <section className="kv-settings-card">
            <div className="kv-settings-card-heading">
              <div>
                <h2>Account security</h2>

                <p>Manage your current session.</p>
              </div>

              <ShieldCheck size={23} />
            </div>

            <div className="kv-settings-note">
              <LockKeyhole size={18} />

              <p>
                Your account uses password-based
                authentication and protected API access.
              </p>
            </div>

            <Button
              variant="danger"
              fullWidth
              icon={LogOut}
              onClick={() => setLogoutOpen(true)}
            >
              Sign out
            </Button>
          </section>
        </div>
      </div>

      <ConfirmDialog
        open={logoutOpen}
        title="Sign out?"
        message="You will need to sign in again to access your business workspace."
        confirmText="Sign out"
        cancelText="Stay signed in"
        onConfirm={handleLogout}
        onCancel={() => setLogoutOpen(false)}
      />
    </div>
  );
}