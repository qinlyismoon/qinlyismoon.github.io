import { useState } from "react";
import { useAppSettings } from "../../context/AppSettingsContext";
import { getHomeCopy } from "../../lib/copy";
import { SITE_VERSION, SITE_YEAR } from "../../lib/siteMeta";
import ReleaseNotes from "./ReleaseNotes";

/** Quiet page colophon — same line on Home, Projects, Teaching, Photography.
 *  The version number opens a short "what changed, and why". */
export default function PageCopyright({ className = "" }) {
  const { language } = useAppSettings();
  const { name } = getHomeCopy(language);
  const [open, setOpen] = useState(false);

  return (
    <p className={`home-copyright home-copyright--flow ${className}`.trim()}>
      © {SITE_YEAR} {name} ·{" "}
      <button
        type="button"
        className="home-copyright__version"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-label={
          language === "zh"
            ? `v${SITE_VERSION}，查看改了什么`
            : `v${SITE_VERSION}, see what changed`
        }
      >
        v{SITE_VERSION}
      </button>
      {open ? <ReleaseNotes language={language} onClose={() => setOpen(false)} /> : null}
    </p>
  );
}
