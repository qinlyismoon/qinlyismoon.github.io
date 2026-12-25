import { useLang } from "./shared";

// Same visual language as the edge-case diagram below: white boxes, the
// three "saved" places grouped together.
const T = {
  en: {
    saved: "Counts as saved",
    before: { name: "New money", desc: "Not saved yet" },
    inside: [
      { name: "In a goal", desc: "Counts toward the goal", states: ["Active", "Paused · nothing due"] },
      { name: "Free to assign", desc: "Saved, no goal yet · can be taken out", tag: "Added" },
    ],
    after: { name: "Taken out", desc: "Back to you" },
  },
  zh: {
    saved: "都算已存下",
    before: { name: "新的钱", desc: "还没存下" },
    inside: [
      { name: "在目标里", desc: "计入目标进度", states: ["进行中", "已暂停 · 不要求存"] },
      { name: "Free to assign", desc: "已存下，还没分配；可直接取出", tag: "新增" },
    ],
    after: { name: "已取出", desc: "回到你手上" },
  },
};

function Place({ name, desc, states, tag }) {
  return (
    <div className={`mm-places__node${tag ? " is-new" : ""}`}>
      {tag ? <span className="mm-places__tag">{tag}</span> : null}
      <p className="mm-places__name">{name}</p>
      <p className="mm-places__desc">{desc}</p>
      {states ? (
        <div className="mm-places__states">
          {states.map((x, i) => <span key={x} className={i ? "is-paused" : ""}>{x}</span>)}
        </div>
      ) : null}
    </div>
  );
}

/** The four places money can be; pausing is a state of a goal, not a place. */
export default function MoneyPlaces() {
  const t = T[useLang()];
  return (
    <div className="mm-widget mm-places">
      <Place {...t.before} />
      <div className="mm-places__group">
        <p className="mm-places__group-label">{t.saved}</p>
        <div className="mm-places__group-row">
          {t.inside.map((p) => (
            <Place key={p.name} {...p} />
          ))}
        </div>
      </div>
      <Place {...t.after} />
    </div>
  );
}
