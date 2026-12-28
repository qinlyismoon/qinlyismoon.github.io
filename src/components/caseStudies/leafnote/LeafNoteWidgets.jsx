import { useAppSettings } from "../../../context/AppSettingsContext";
import useHorizontalRail from "../../../hooks/useHorizontalRail";
import RailNudge from "../RailNudge";
import Phone from "./Phone";
import { AVATAR, FLOW, FLOW_EDGE, FLOW_NEXT, HOOKS, MILESTONES, QUADRANT, TRADEOFFS, TRADE_LABELS, img } from "./content";

const useLang = () => (useAppSettings().language === "zh" ? "zh" : "en");

function trackEdgeClass(rail) {
  return `${rail.edges.start ? " has-more-start" : ""}${rail.edges.end ? " has-more-end" : ""}`;
}

/** Priority as a 2×2 inside the usual grey panel: rows = how central to the
 *  handoff, columns = how often it comes up. */
export function LnPriority() {
  const q = QUADRANT[useLang()];
  const [now, next, simple, not] = q.cells;
  const Cell = ({ cell, col, row }) => (
    <section className={`ln-quad__cell ln-quad__cell--${cell.key}`}>
      <p className="ln-quad__where">{q.x[col]} · {q.y[row]}</p>
      <h4>{cell.title}</h4>
      <ul>{cell.items.map((item) => <li key={item}>{item}</li>)}</ul>
    </section>
  );
  return (
    <div className="ln-panel ln-quad">
      <span aria-hidden="true" />
      <span className="ln-quad__axis">{q.x[0]}</span>
      <span className="ln-quad__axis">{q.x[1]}</span>
      <span className="ln-quad__axis ln-quad__axis--row">{q.y[0]}</span>
      <Cell cell={now} col={0} row={0} />
      <Cell cell={next} col={1} row={0} />
      <span className="ln-quad__axis ln-quad__axis--row">{q.y[1]}</span>
      <Cell cell={simple} col={0} row={1} />
      <Cell cell={not} col={1} row={1} />
    </div>
  );
}

/** Milestone opener: same panel as every other widget; whose side it shows
 *  is carried by the avatars and the label, not by colour. */
function Milestone({ id }) {
  const m = MILESTONES[id];
  const c = m[useLang()];
  const people = m.side === "both" ? ["maya", "jordan"] : m.side === "jordan" ? ["jordan"] : [];
  return (
    <div className={`ln-panel ln-ms${m.shots.length ? "" : " ln-ms--text"}`}>
      <div className="ln-ms__copy">
        <p className="ln-ms__label">
          {people.length ? (
            <span className="ln-ms__people">{people.map((p) => <img key={p} src={AVATAR[p]} alt="" />)}</span>
          ) : null}
          {c.label}
        </p>
        <h4 className="ln-ms__title">{c.title}</h4>
        <p className="ln-ms__text">{c.text}</p>
      </div>
      {m.shots.length ? (
        <div className={`ln-ms__shots ln-ms__shots--${m.shots.length}`}>
          {m.shots.map((s, i) => (
            <Phone key={s} src={img(s)} alt="" who={m.side === "both" ? (i ? "Jordan" : "Maya") : undefined} />
          ))}
        </div>
      ) : null}
    </div>
  );
}
export const LnM1 = () => <Milestone id="m1" />;
export const LnM2 = () => <Milestone id="m2" />;
export const LnM3 = () => <Milestone id="m3" />;

/** Five states as a scrollable screen sequence (same pattern as Money Map's
 *  journey): screen, step, what happens, then whose job the next check is. */
export function LnFlow() {
  const lang = useLang();
  const track = useHorizontalRail();
  return (
    <div ref={track.wrapRef} className={`ln-panel ln-track-wrap${trackEdgeClass(track)}`}>
      <RailNudge
        canPrev={track.canPrev}
        canNext={track.canNext}
        onPrev={track.stepPrev}
        onNext={track.stepNext}
      />
      <ol ref={track.scrollerRef} className="ln-track" tabIndex={0} aria-label={lang === "zh" ? "滑动查看流程" : "Scroll through the flow"}>
        {FLOW[lang].map((s, i) => (
          <li key={s.title} className="ln-track__step">
            <Phone src={img(s.shot)} alt={s.title} />
            <p className="ln-track__label"><span>{i + 1}</span>{s.title}</p>
            <p className="ln-track__text">{s.text}</p>
            <p className={`ln-track__who ln-track__who--${s.side}`}>
              <img src={AVATAR[s.side]} alt="" />
              <span>{FLOW_NEXT[lang]}: <b>{s.who}</b></span>
            </p>
            <p className="ln-track__edge"><span>{FLOW_EDGE[lang]}</span>{s.edge}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

const Mark = ({ ok }) => (
  <svg className={`ln-cmp__mark ${ok ? "is-ok" : "is-no"}`} viewBox="0 0 16 16" aria-hidden="true">
    <circle cx="8" cy="8" r="7.5" />
    {ok ? <path d="M4.6 8.3l2.2 2.2 4.6-4.8" /> : <path d="M5.4 5.4l5.2 5.2M10.6 5.4l-5.2 5.2" />}
  </svg>
);

function Tradeoff({ id, n, lang }) {
  const t = TRADEOFFS[id];
  const L = TRADE_LABELS[lang];
  const side = (which, ok) => (
    <figure className={`ln-cmp__card ${ok ? "is-after" : "is-before"}`}>
      <div className={`ln-cmp__shots ln-cmp__shots--${t[which].shots.length}${t[which].wide ? " ln-cmp__shots--wide" : ""}`}>
        {t[which].shots.map(([name, marks, ratio]) => (
          <Phone key={name} src={img(name)} alt="" marks={marks} ratio={ratio} tone={ok ? "after" : "before"} />
        ))}
      </div>
      <figcaption>
        <span className="ln-cmp__tag"><Mark ok={ok} />{ok ? L.after : L.before}</span>
        <p>{t[which].text[lang]}</p>
      </figcaption>
    </figure>
  );
  return (
    <article className="ln-cmp">
      <h4 className="ln-cmp__title"><span>{L.n} {n}</span>{t.title[lang]}</h4>
      <div className="ln-cmp__pair">
        {side("before", false)}
        {side("after", true)}
      </div>
      <div className="ln-panel ln-cmp__eval">
        <div className="ln-cmp__row">
          <p className="ln-cmp__k"><i className="is-gain" aria-hidden="true">+</i>{L.gain}</p>
          <p className="ln-cmp__v">{t.gain[lang]}</p>
        </div>
        <div className="ln-cmp__row">
          <p className="ln-cmp__k"><i className="is-cost" aria-hidden="true">−</i>{L.cost}</p>
          <p className="ln-cmp__v">{t.cost[lang]}</p>
        </div>
        <div className="ln-cmp__row ln-cmp__row--worth">
          <p className="ln-cmp__k">{L.worth}</p>
          <p className="ln-cmp__v">{t.worth[lang]}</p>
        </div>
      </div>
    </article>
  );
}

export function LnTradeCheck() {
  return <div className="ln-trades"><Tradeoff id="check" n={1} lang={useLang()} /></div>;
}
export function LnTradeHandoff() {
  const lang = useLang();
  return (
    <div className="ln-trades">
      <Tradeoff id="tabs" n={2} lang={lang} />
      <Tradeoff id="once" n={3} lang={lang} />
      <Tradeoff id="now" n={4} lang={lang} />
    </div>
  );
}

/** What comes next, pinned to where it plugs into the current build. */
export function LnHooks() {
  const lang = useLang();
  const h = HOOKS[lang];
  const track = useHorizontalRail();
  return (
    <div ref={track.wrapRef} className={`ln-panel ln-track-wrap${trackEdgeClass(track)}`}>
      <RailNudge
        canPrev={track.canPrev}
        canNext={track.canNext}
        onPrev={track.stepPrev}
        onNext={track.stepNext}
      />
      <ol ref={track.scrollerRef} className="ln-track ln-track--hooks" tabIndex={0} aria-label={lang === "zh" ? "滑动查看下一步" : "Scroll through next steps"}>
        {h.items.map((item, i) => (
          <li key={item.title} className="ln-track__step">
            <Phone src={img(item.shot)} alt={item.title} marks={item.marks} tone="after" />
            <p className="ln-track__label"><span>{i + 1}</span>{item.title}</p>
            <p className="ln-track__text"><b className="ln-track__k">{h.now}</b>{item.now}</p>
            <p className="ln-track__edge ln-track__edge--next"><span>{h.next}</span>{item.next}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
