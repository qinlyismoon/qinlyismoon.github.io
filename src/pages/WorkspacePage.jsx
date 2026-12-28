import { useMemo } from "react";
import { useAppSettings } from "../context/AppSettingsContext";
import { getWorkspaceCopy } from "../lib/copy";
// Flat SVG desk (previous version) — swap this import back to roll back:
// import InteractiveWorkspace from "../components/workspace/InteractiveWorkspace";
import Desk3D from "../components/workspace/desk3d/Desk3D";
import DeskCloseButton from "../components/workspace/DeskCloseButton";

export default function WorkspacePage({
  environment,
  isLampOn,
  onLampToggle,
  isNight,
  isActive,
}) {
  const { language } = useAppSettings();

  const copy = useMemo(() => getWorkspaceCopy(language), [language]);

  return (
    <div className="workspace-page__content workspace-page__content--3d">
      <DeskCloseButton returnToOrigin />
      <Desk3D
        isNight={isNight}
        isLampOn={isLampOn}
        onLampToggle={onLampToggle}
        isActive={isActive}
      />
    </div>
  );
}
