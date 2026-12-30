import { useAppSettings } from "../../../context/AppSettingsContext";
import RailNudge from "../RailNudge";
import useHorizontalRail from "../../../hooks/useHorizontalRail";
import "./color-analysis.css";

const S = "/work/color-analysis/screens/";

// Who built what, shown on the prototype's own screens.
const COPY = {
  en: {
    lanes: [
      {
        id: "me",
        who: "Me · Cursor + Claude Code",
        what: "Flow, chat and task cards, camera, drape test, season logic, report",
        screens: [
          ["03-photo-card", "Task card"],
          ["17-drape-a", "Drape test"],
          ["25-sat-done", "Season logic"],
          ["29-report-profile", "Report"],
        ],
      },
      {
        id: "eng",
        who: "Engineer · AI APIs",
        what: "Connected photo analysis and the drape hint to the model",
        screens: [
          ["09-analyzing", "Photo analysis"],
          ["18-drape-b-ai", "Drape hint"],
        ],
      },
    ],
    caption: "Every version ran end to end, so reviews with the PM and the color expert happened on a real flow.",
  },
  zh: {
    lanes: [
      {
        id: "me",
        who: "我 · Cursor + Claude Code",
        what: "流程、对话与任务卡片、拍照、色布测试、季型逻辑、报告",
        screens: [
          ["03-photo-card", "任务卡片"],
          ["17-drape-a", "色布测试"],
          ["25-sat-done", "季型逻辑"],
          ["29-report-profile", "报告"],
        ],
      },
      {
        id: "eng",
        who: "工程师 · AI 接口",
        what: "把照片分析和色布提示接入模型",
        screens: [
          ["09-analyzing", "照片分析"],
          ["18-drape-b-ai", "色布提示"],
        ],
      },
    ],
    caption: "每一版都能从头跑到尾，和产品经理、色彩专家的评审都在真实流程上进行。",
  },
};

export default function BuildLanes() {
  const { language } = useAppSettings();
  const t = COPY[language] ?? COPY.en;
  // One 6-column grid: group headers on row 1, phones on row 2, so
  // every phone is the same size and both groups line up.
  let col = 1;
  // Narrow screens keep this same grid and swipe it sideways, so the two
  // groups and their phones never reflow into a jumbled stack.
  const rail = useHorizontalRail();
  const edge = `${rail.edges.start ? " has-more-start" : ""}${rail.edges.end ? " has-more-end" : ""}`;
  return (
    <figure className="ca-build" aria-label={t.lanes.map((l) => l.who).join(" / ")}>
      <div ref={rail.wrapRef} className={`ca-build__wrap${edge}`}>
      <RailNudge canPrev={rail.canPrev} canNext={rail.canNext} onPrev={rail.stepPrev} onNext={rail.stepNext} />
      <div ref={rail.scrollerRef} className="ca-build__scroll">
      <div className="ca-build__grid">
        {t.lanes.map((lane, laneIndex) => {
          const start = col;
          col += lane.screens.length;
          return (
            <header
              key={lane.id}
              className="ca-build__group"
              style={{ gridColumn: `${start} / ${col}`, order: laneIndex * 2 }}
            >
              <span className="ca-build__who">{lane.who}</span>
              <span className="ca-build__what">{lane.what}</span>
            </header>
          );
        })}
        {t.lanes.flatMap((lane, laneIndex) =>
          lane.screens.map(([file, label]) => (
            <div key={file} className="ca-build__shot" style={{ order: laneIndex * 2 + 1 }}>
              <img className="ca-shot" src={`${S}${file}.jpg`} alt={label} loading="lazy" />
              <span>{label}</span>
            </div>
          )),
        )}
      </div>
      </div>
      </div>
    </figure>
  );
}
