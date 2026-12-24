/**
 * Two city cards — Columbus (where I am) and Chongqing (where I'm from).
 * Each stands on its own: local time, local date, local weather. No offset
 * relative to the other city.
 *
 * Board language: the same warm-gray tile as every other block; colour only
 * where it means something — the clock face darkens at local night, and the
 * weather glyph carries a soft hue.
 */
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import useDeskEnvironment from "../../hooks/useDeskEnvironment";
import {
  CHONGQING_TZ,
  useHandAngles,
  useZonedLiveClock,
} from "../../hooks/useEasternTime";
import {
  SITE_LOCATION,
  fetchCurrentWeather,
  formatTempC,
  weatherConditionLabel,
} from "../../lib/weather";
import { CHONGQING_LAND, OHIO_LAND } from "../../lib/landMarks";
import { CityArt } from "./CityScene";

const COLUMBUS_TZ = "America/New_York";
const CHONGQING_COORDS = { latitude: 29.563, longitude: 106.5516 };
const WEATHER_REFRESH_MS = 15 * 60_000;
/** After a failed request, try again soon instead of waiting 15 minutes. */
const WEATHER_RETRY_MS = 30_000;

/** Weather for one city (Columbus reuses the desk's shared reading). */
function useCityWeather(coords, skip) {
  const [weather, setWeather] = useState(null);
  useEffect(() => {
    if (skip) return undefined;
    let cancelled = false;
    let retry = null;
    const load = async () => {
      window.clearTimeout(retry);
      try {
        const next = await fetchCurrentWeather(coords);
        if (!cancelled) setWeather(next);
      } catch {
        // Keep the last reading (the card shows time as its number
        // meanwhile) and try again shortly.
        if (!cancelled) retry = window.setTimeout(load, WEATHER_RETRY_MS);
      }
    };
    load();
    const id = window.setInterval(load, WEATHER_REFRESH_MS);
    return () => {
      cancelled = true;
      window.clearInterval(id);
      window.clearTimeout(retry);
    };
  }, [coords, skip]);
  return weather;
}

/** "12:19 PM" / "12:19" — no seconds; the second hand already moves. */
function useShortTime(language, timeZone) {
  const format = () =>
    new Intl.DateTimeFormat(language === "zh" ? "zh-CN" : "en-US", {
      timeZone,
      // 24-hour in Chinese gets two digits, so 01:21 never reads as 1 PM.
      hour: language === "zh" ? "2-digit" : "numeric",
      minute: "2-digit",
      hour12: language !== "zh",
    }).format(new Date());
  const [time, setTime] = useState(format);
  useEffect(() => {
    const tick = () => setTime(format());
    tick();
    const id = window.setInterval(tick, 15_000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language, timeZone]);
  return time;
}

const CLEAR_NIGHT = { en: "Clear", zh: "晴" };

function localHour(timeZone) {
  const hour = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hour: "numeric",
    hourCycle: "h23",
  }).format(new Date());
  return Number(hour);
}

const LANDS = { ohio: OHIO_LAND, chongqing: CHONGQING_LAND };

/** Minutes ahead of UTC for a time zone, right now. */
function tzOffsetMinutes(timeZone) {
  const now = new Date();
  const local = new Date(now.toLocaleString("en-US", { timeZone }));
  const utc = new Date(now.toLocaleString("en-US", { timeZone: "UTC" }));
  return Math.round((local - utc) / 60000);
}

const SWITCH_MS = 1300;
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/**
 * The clock keeps running through a city switch: the hands sweep to the
 * new local time instead of jumping — forward when the new city is ahead
 * (Columbus → Chongqing: the hour hand goes the full 13 hours, past a
 * whole turn), backward when it is behind. The minute hand makes one
 * full turn along the way.
 */
function SweepClock({ timeZone }) {
  const raw = useHandAngles(timeZone);
  const prevZone = useRef(timeZone);
  const sweep = useRef(null);
  if (prevZone.current !== timeZone) {
    const diffHours = (tzOffsetMinutes(timeZone) - tzOffsetMinutes(prevZone.current)) / 60;
    const sign = Math.sign(diffHours) || 1;
    const reduce = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    sweep.current = reduce
      ? null
      : { start: performance.now(), hour: -diffHours * 30, minute: -sign * 360 };
    prevZone.current = timeZone;
  }
  let hourOffset = 0;
  let minuteOffset = 0;
  if (sweep.current) {
    const t = Math.min(1, (performance.now() - sweep.current.start) / SWITCH_MS);
    const left = 1 - easeInOut(t);
    hourOffset = sweep.current.hour * left;
    minuteOffset = sweep.current.minute * left;
    if (t >= 1) sweep.current = null;
  }
  const hand = (deg, len, cls, width) => (
    <line
      x1="60"
      y1="60"
      x2={60 + Math.sin((deg * Math.PI) / 180) * len}
      y2={60 - Math.cos((deg * Math.PI) / 180) * len}
      className={cls}
      strokeWidth={width}
      strokeLinecap="round"
    />
  );
  return (
    <div className="home-status__analog" aria-hidden="true">
      <svg viewBox="0 0 120 120" className="home-status__analog-face">
        <circle cx="60" cy="60" r="52" fill="none" stroke="currentColor" strokeOpacity="0.12" strokeWidth="1.5" />
        {Array.from({ length: 12 }, (_, index) => {
          const angle = (index / 12) * Math.PI * 2;
          return (
            <line
              key={index}
              x1={60 + Math.sin(angle) * 42}
              y1={60 - Math.cos(angle) * 42}
              x2={60 + Math.sin(angle) * 48}
              y2={60 - Math.cos(angle) * 48}
              stroke="currentColor"
              strokeOpacity="0.55"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          );
        })}
        {hand(raw.hour + hourOffset, 28, "home-status__hour", 3.4)}
        {hand(raw.minute + minuteOffset, 40, "home-status__minute", 2.4)}
        {hand(raw.second, 44, "home-status__second", 1.4)}
        <circle cx="60" cy="60" r="3" className="home-status__hub" />
      </svg>
    </div>
  );
}

/* ── Rolling text ─────────────────────────────────────────────────────
   Only what changes moves. Text is split into tokens (single digits,
   words, and each other character); the old and new token lists are
   diffed, unchanged tokens stay put, and each changed token rolls in its
   own cell — up when the value goes up / time goes forward, down
   otherwise. A changed cell eases its width, so the line never jumps. */
const TOKEN_RE = /\d|[A-Za-z\u00C0-\u024F\u4e00-\u9fff]+|[^\dA-Za-z\u00C0-\u024F\u4e00-\u9fff]/g;
const tokenize = (text) => String(text ?? "").match(TOKEN_RE) ?? [];

function diffTokens(from, to) {
  const a = tokenize(from);
  const b = tokenize(to);
  const n = a.length;
  const m = b.length;
  const dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i -= 1) {
    for (let j = m - 1; j >= 0; j -= 1) {
      dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }
  const out = [];
  let i = 0;
  let j = 0;
  let pendFrom = "";
  let pendTo = "";
  const flush = () => {
    if (pendFrom || pendTo) out.push({ change: true, from: pendFrom, to: pendTo });
    pendFrom = "";
    pendTo = "";
  };
  while (i < n || j < m) {
    if (i < n && j < m && a[i] === b[j]) {
      flush();
      out.push({ change: false, to: b[j] });
      i += 1;
      j += 1;
    } else if (j < m && (i >= n || dp[i][j + 1] >= dp[i + 1][j])) {
      pendTo += b[j];
      j += 1;
    } else {
      pendFrom += a[i];
      i += 1;
    }
  }
  flush();
  return out;
}

function RollCell({ from, to, delay }) {
  const cell = useRef(null);
  const outRef = useRef(null);
  const inRef = useRef(null);
  useLayoutEffect(() => {
    const el = cell.current;
    if (!el) return undefined;
    const w0 = outRef.current ? outRef.current.offsetWidth : 0;
    const w1 = inRef.current ? inRef.current.offsetWidth : 0;
    el.style.width = `${w0}px`;
    // eslint-disable-next-line no-unused-expressions
    el.offsetWidth;
    el.style.transition = `width 420ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms`;
    el.style.width = `${w1}px`;
    return undefined;
  }, [delay]);
  return (
    <span ref={cell} className="roll__cell" style={{ "--delay": `${delay}ms` }}>
      {from ? <span ref={outRef} className="roll__out" aria-hidden="true">{from}</span> : null}
      {to ? <span ref={inRef} className="roll__in">{to}</span> : null}
    </span>
  );
}

const firstNumber = (text) => {
  const match = String(text ?? "").match(/-?\d+(\.\d+)?/);
  return match ? Number(match[0]) : null;
};

/* `numeric`: the direction comes from the values themselves — up when the
   new number is higher, down when lower. Otherwise `dir` is used (time
   moving forward or back between the two cities). */
function Roll({ value, dir = "up", numeric = false, delay = 0, className }) {
  const [state, setState] = useState({ value, items: null, dir, key: 0 });
  useEffect(() => {
    if (state.value === value) return undefined;
    setState((s) => {
      let nextDir = dir;
      if (numeric) {
        const a = firstNumber(s.value);
        const b = firstNumber(value);
        if (a !== null && b !== null && a !== b) nextDir = b > a ? "up" : "down";
      }
      return { value, items: diffTokens(s.value, value), dir: nextDir, key: s.key + 1 };
    });
    const id = window.setTimeout(() => setState((s) => ({ ...s, items: null })), 620 + delay + 200);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  let changed = 0;
  return (
    <span className={`roll roll--${state.dir}${className ? ` ${className}` : ""}`} aria-label={String(state.value)}>
      {state.items
        ? state.items.map((item, idx) =>
            item.change ? (
              <RollCell key={`${state.key}-${idx}`} from={item.from} to={item.to} delay={delay + 28 * changed++} />
            ) : (
              <span key={`${state.key}-${idx}`} className="roll__same">{item.to}</span>
            ),
          )
        : <span className="roll__same">{state.value}</span>}
    </span>
  );
}

/**
 * One city card: Columbus or Chongqing. The switch is the two map shapes
 * (Ohio, Chongqing). The card shows the chosen city's time and weather,
 * with its little scene placed in the lower half. Columbus first.
 */
export default function HomeStatusTiles({ language, copy }) {
  const columbus = useDeskEnvironment(language).weather;
  const chongqing = useCityWeather(CHONGQING_COORDS, false);
  const [city, setCity] = useState("ohio");
  const [leaving, setLeaving] = useState(false);
  const [dir, setDir] = useState("up");
  // Switching: the current scene takes itself down first (towers sink,
  // the rest fades), then the next city builds up part by part.
  const choose = (next) => {
    if (next === city || leaving) return;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setDir(tzOffsetMinutes(cities[next].timeZone) >= tzOffsetMinutes(cities[city].timeZone) ? "up" : "down");
      setCity(next);
      return;
    }
    setLeaving(true);
    setDir(tzOffsetMinutes(cities[next].timeZone) >= tzOffsetMinutes(cities[city].timeZone) ? "up" : "down");
    window.setTimeout(() => {
      setCity(next);
      setLeaving(false);
    }, 300);
  };
  const columbusLabel =
    language === "zh" ? SITE_LOCATION.labelZh : SITE_LOCATION.labelEn;
  const cities = {
    ohio: { place: columbusLabel, timeZone: COLUMBUS_TZ, weather: columbus },
    chongqing: { place: copy.chongqingLabel, timeZone: CHONGQING_TZ, weather: chongqing },
  };
  const current = cities[city];
  return (
    <HomeCityCard
      city={city}
      onChoose={choose}
      leaving={leaving}
      dir={dir}
      cities={cities}
      place={current.place}
      timeZone={current.timeZone}
      weather={current.weather}
      language={language}
      copy={copy}
    />
  );
}

function HomeCityCard({ city, onChoose, leaving, dir, cities, place, timeZone, weather, language, copy }) {
  const { date, phase, phaseLabel } = useZonedLiveClock(language, timeZone);
  const time = useShortTime(language, timeZone);
  const hasWeather = weather && Number.isFinite(weather.temperatureC);
  const night =
    hasWeather && typeof weather.isDay === "boolean"
      ? !weather.isDay
      : phase === "night" || localHour(timeZone) < 7;
  const kind = hasWeather ? weather.kind : "none";
  const clearNight = night && kind === "sunny";
  const condition = hasWeather
    ? clearNight
      ? CLEAR_NIGHT[language] ?? CLEAR_NIGHT.en
      : weatherConditionLabel(language, kind)
    : null;
  const hasRange =
    hasWeather && Number.isFinite(weather.highC) && Number.isFinite(weather.lowC);
  const range = hasRange
    ? `${copy.highShort} ${Math.round(weather.highC)}° · ${copy.lowShort} ${Math.round(weather.lowC)}°`
    : null;
  // Weekday gets its own fixed slot so "Wed" → "Fri" never shifts the date.
  const dateParts = String(date).split(" · ");

  return (
    <article className={`bento-tile home-city home-city--${language === "zh" ? "zh" : "en"}${night ? " is-night" : ""}${leaving ? " is-leaving" : ""}`}>
      <div className="home-city__head">
        <p className="bento-tile__kicker home-city__place"><Roll value={place} dir={dir} delay={0} /></p>
        <div className="home-city__switch" role="group" aria-label={copy.statusLabel}>
          {Object.entries(cities).map(([id, item]) => {
            const land = LANDS[id];
            return (
              <button
                key={id}
                type="button"
                className={`home-city__map home-city__map--${id}${id === city ? " is-active" : ""}`}
                aria-pressed={id === city}
                aria-label={item.place}
                title={item.place}
                onClick={() => onChoose(id)}
              >
                <svg viewBox={land.viewBox} aria-hidden="true">
                  <path d={land.path} />
                </svg>
              </button>
            );
          })}
        </div>
      </div>

      <div className="home-city__now">
        <div className={`home-status__clock home-city__clock${night ? " is-night" : ""}`}>
          <SweepClock timeZone={timeZone} />
        </div>
        <div className="home-city__read">
          <p className="home-city__temp">
            {hasWeather ? (
              <Roll value={formatTempC(weather.temperatureC)} numeric delay={90} />
            ) : (
              <Roll value={time} dir={dir} delay={90} />
            )}
          </p>
          {/* Fixed slots, so a longer word or an extra digit never shifts
              what comes after it. */}
          {hasWeather ? (
            <p className="home-city__line">
              <span className="hc-slot hc-slot--cond"><Roll value={condition} dir={dir} delay={180} /></span>
              {hasRange ? (
                <>
                  <span className="hc-sep"> · </span>
                  <span className="hc-slot hc-slot--temp">
                    {copy.highShort} <span className="hc-num"><Roll value={`${Math.round(weather.highC)}°`} numeric delay={220} /></span>
                  </span>
                  <span className="hc-sep"> · </span>
                  <span className="hc-slot hc-slot--temp">
                    {copy.lowShort} <span className="hc-num"><Roll value={`${Math.round(weather.lowC)}°`} numeric delay={260} /></span>
                  </span>
                </>
              ) : null}
            </p>
          ) : (
            <p className="home-city__line"><Roll value={date} dir={dir} delay={180} /></p>
          )}
          {hasWeather ? (
            <p className="home-city__line">
              <span className="hc-slot hc-slot--time"><Roll value={time} dir={dir} delay={300} /></span>
              <span className="hc-sep"> · </span>
              {dateParts.length > 1 ? (
                <>
                  <span className="hc-slot hc-slot--weekday"><Roll value={dateParts[0]} dir={dir} delay={350} /></span>
                  <span className="hc-sep"> · </span>
                  <Roll value={dateParts.slice(1).join(" · ")} dir={dir} delay={400} />
                </>
              ) : (
                <Roll value={date} dir={dir} delay={350} />
              )}
            </p>
          ) : null}
        </div>
      </div>

      <div className="home-city__scene" key={`scene-${city}`}>
        <CityArt place={city} kind={kind} night={night} />
      </div>

      <span className="visually-hidden">{`${place}: ${time}, ${date}, ${phaseLabel}${
        hasWeather ? `, ${formatTempC(weather.temperatureC)} ${condition}` : ""
      }`}</span>
    </article>
  );
}
