import {
  useNavigate,
  useLocation,
} from "react-router-dom";

import { Mic } from "lucide-react";

import useLanguage from "../../hooks/useLanguage";
import useShop from "../../hooks/useShop";

import appConfig from "../../config/appConfig";

import { ROUTES } from "../../constants/routes";

export default function FloatingVoiceButton() {
  const navigate = useNavigate();
  const location = useLocation();

  const { t } = useLanguage();

  const { hasShop } = useShop();

  if (
    !appConfig.voiceEnabled ||
    !hasShop ||
    location.pathname === ROUTES.VOICE_ASSISTANT
  ) {
    return null;
  }

  return (
    <button
      type="button"
      className="kv-floating-voice"
      title={t("navigation.voiceAssistant")}
      aria-label={t("navigation.voiceAssistant")}
      onClick={() => navigate(ROUTES.VOICE_ASSISTANT)}
    >
      <span
        className="kv-floating-voice__ring"
        aria-hidden="true"
      />

      <Mic size={25} strokeWidth={1.9} />

      <span className="kv-floating-voice__label">
        {t("navigation.voiceAssistant")}
      </span>
    </button>
  );
}