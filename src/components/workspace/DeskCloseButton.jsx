import { usePageTransition } from "../../context/PageTransitionContext";
import { useAppSettings } from "../../context/AppSettingsContext";
import useWindowChromeSide from "../../hooks/useWindowChromeSide";
import { CloseIcon } from "../shared/DockIcons";
import { getWorkspaceCopy } from "../../lib/copy";

/** Fixed close control so Desk / About can return Home without the dock. */
export default function DeskCloseButton({ label, returnToOrigin = false } = {}) {
  const { navigateToHome, closeDesk } = usePageTransition();
  const { language } = useAppSettings();
  const chromeSide = useWindowChromeSide();
  const copy = getWorkspaceCopy(language);
  const ariaLabel = label ?? copy.closeLabel;

  return (
    <button
      type="button"
      className={`desk-close desk-close--${chromeSide}`}
      aria-label={ariaLabel}
      onClick={() => (returnToOrigin ? closeDesk : navigateToHome)({ silent: true })}
    >
      <CloseIcon className="vibe-detail__tool-icon" />
    </button>
  );
}
