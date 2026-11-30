const STRINGS = {
  charge: "Charge",
  effort: "Effort",
  rest: "Rest",
  battery: "Battery",
  steps: "Steps",
  sync: "Synced",
  details: "NOOP details",
  popupTitle: "NOOP details",
  popupCurrent: "Current NOOP metrics",
  popupTrends: "NOOP trends",
  noSensors: "No NOOP sensors found",
  noSensorsHint: "Select the sensors in the card editor.",
  justNow: "Just now",
  secondsAgo: "{n}s ago",
  minutesAgo: "{n}m ago",
  hoursAgo: "{n}h ago",
  daysAgo: "{n}d ago",
  unknown: "Unknown",
  metricAria: "{label}: {value} of 100",
  metricAriaUnavailable: "{label}: unavailable",
  primaryEntity: "Primary NOOP entity",
  chargeEntity: "Charge entity",
  effortEntity: "Effort entity",
  restEntity: "Rest entity",
  batteryEntity: "Battery entity",
  stepsEntity: "Steps entity",
  syncEntity: "Sync entity",
  heartRateEntity: "Heart rate entity",
  optional: "optional",
};

const METRIC_DEFINITIONS = [
  { key: "charge", className: "charge" },
  { key: "effort", className: "effort" },
  { key: "rest", className: "rest" },
];

const METRIC_KEYS = ["charge", "effort", "rest", "battery", "steps"];

const DETAIL_KEYS = ["charge", "effort", "rest", "battery", "steps", "heart_rate"];

// Entity names produced by the NOOP Push integration, matched as id suffixes so a
// renamed device still resolves without hard-coded entity ids.
const DISCOVERY_TOKENS = {
  charge: ["noop_charge"],
  effort: ["daily_effort", "noop_effort"],
  rest: ["noop_rest"],
  battery: ["noop_battery"],
  steps: ["noop_steps"],
};

const NOOP_ENTITY_SELECTOR = { entity: { domain: "sensor", integration: "noop_push" } };

const styles = `
  :host {
    display: block;
    container-type: inline-size;
    --noop-pad: clamp(10px, 3cqw, 18px);
    --noop-gap: clamp(6px, 3cqw, 24px);
    --noop-value-size: clamp(20.8px, 7cqw, 30.4px);
    --noop-tank: #101c2d;
    --noop-tank-line: rgb(255 255 255 / 14%);
    --noop-text: var(--primary-text-color, #f8fafc);
    --noop-muted: var(--secondary-text-color, #aeb9c8);
  }

  .card {
    box-sizing: border-box;
    display: block;
    padding: calc(var(--noop-pad) * 0.55) var(--noop-pad) calc(var(--noop-pad) * 0.5);
    overflow: hidden;
    color: var(--noop-text);
    background: var(--ha-card-background, var(--card-background-color, #192b40));
    border: var(--ha-card-border-width, 1px) solid var(--ha-card-border-color, var(--divider-color, transparent));
    border-radius: var(--ha-card-border-radius, 12px);
    box-shadow: var(--ha-card-box-shadow, none);
    cursor: pointer;
    transition: border-color 160ms ease-out;
  }

  .card.is-static { cursor: default; }
  .card:hover { border-color: var(--primary-color, #5ca9ff); }
  .card:focus-visible {
    outline: 2px solid var(--primary-color, #5ca9ff);
    outline-color: color-mix(in srgb, var(--primary-color, #5ca9ff) 70%, var(--primary-text-color, #f8fafc));
    outline-offset: 2px;
  }

  .metrics {
    max-width: 420px;
    margin-inline: auto;
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: var(--noop-gap);
    align-items: start;
  }

  .metric {
    min-width: 0;
    text-align: center;
  }

  .circle {
    --metric-color: #d4623a;
    --fill-height: 0%;
    --crest-height: 4px;
    position: relative;
    display: grid;
    width: 72px;
    width: min(88px, max(40px, calc((100cqw - 2 * var(--noop-pad) - 2 * var(--noop-gap)) / 3)));
    aspect-ratio: 1;
    margin: 0 auto 6px;
    place-items: center;
    overflow: hidden;
    border-radius: 50%;
    background:
      radial-gradient(circle at 50% 0%, rgb(255 255 255 / 7%), transparent 46%),
      var(--noop-tank);
    box-shadow:
      inset 0 0 0 1px var(--noop-tank-line),
      inset 0 -10px 14px rgb(0 0 0 / 28%);
  }

  .circle.charge { --metric-color: var(--noop-charge, #d4623a); }
  .circle.effort { --metric-color: var(--noop-effort, #c9a227); }
  .circle.rest { --metric-color: var(--noop-rest, #20af6d); }

  .circle.is-unavailable {
    outline: 1px dashed color-mix(in srgb, var(--noop-muted) 70%, transparent);
    outline-offset: -4px;
  }

  .circle.is-unavailable .fill { display: none; }

  .fill {
    --wave-deep: color-mix(in srgb, black 22%, var(--metric-color));
    --wave-mid: var(--metric-color);
    --wave-top: color-mix(in srgb, white 26%, var(--metric-color));
    position: absolute;
    right: -14%;
    bottom: 0;
    left: -14%;
    z-index: 0;
    height: var(--fill-height);
    background: linear-gradient(180deg, var(--wave-top) 0%, var(--wave-mid) 40%, var(--wave-deep) 100%);
    transition: height 700ms cubic-bezier(0.22, 1, 0.36, 1);
  }

  .fill::before {
    --wave-shift: -96px;
    content: "";
    position: absolute;
    top: calc(-1 * var(--crest-height));
    left: 0;
    width: calc(96px * 6);
    height: var(--crest-height);
    pointer-events: none;
    background: var(--wave-top);
    -webkit-mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 96 16'%3E%3Cpath fill='%23000' d='M0 9C12 9 12 6 24 6C36 6 36 9 48 9C60 9 60 12 72 12C84 12 84 9 96 9V16H0Z'/%3E%3C/svg%3E");
    mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 96 16'%3E%3Cpath fill='%23000' d='M0 9C12 9 12 6 24 6C36 6 36 9 48 9C60 9 60 12 72 12C84 12 84 9 96 9V16H0Z'/%3E%3C/svg%3E");
    -webkit-mask-repeat: repeat-x;
    mask-repeat: repeat-x;
    -webkit-mask-position: left top;
    mask-position: left top;
    -webkit-mask-size: 96px 16px;
    mask-size: 96px 16px;
    animation: noop-wave 6.4s linear infinite;
  }

  .circle.is-empty .fill::before,
  .circle.is-full .fill::before {
    display: none;
  }

  .circle::after {
    content: "";
    position: absolute;
    inset: 0;
    z-index: 1;
    border-radius: inherit;
    background:
      radial-gradient(90% 55% at 30% 16%, rgb(255 255 255 / 22%), transparent 46%),
      radial-gradient(80% 40% at 50% 118%, rgb(0 0 0 / 22%), transparent 52%);
    pointer-events: none;
  }

  @keyframes noop-wave {
    from { transform: translate3d(0, 0, 0); }
    to { transform: translate3d(var(--wave-shift, -96px), 0, 0); }
  }

  .value {
    position: relative;
    z-index: 2;
    margin: 0 -0.12em;
    padding: 0.04em 0.12em;
    border-radius: 0.3em;
    background: radial-gradient(closest-side, rgb(6 11 19 / 46%), rgb(6 11 19 / 34%) 68%, transparent 100%);
    color: #f8fafc;
    font-size: var(--noop-value-size);
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    line-height: 1;
    text-shadow: 0 1px 2px rgb(0 0 0 / 45%);
  }

  .label {
    color: var(--noop-muted);
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.1em;
    overflow-wrap: anywhere;
    text-transform: uppercase;
  }

  .meta {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 4px 16px;
    margin-top: 8px;
    color: var(--noop-muted);
    font-size: 12px;
    line-height: 1.3;
  }

  .meta-item {
    display: inline-flex;
    align-items: baseline;
    gap: 5px;
    min-width: 0;
  }

  .meta-item strong {
    max-width: 100%;
    overflow-wrap: anywhere;
    color: var(--noop-text);
    font-size: 13px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }

  .meta-item.is-unavailable strong { color: var(--noop-muted); }

  .notice {
    display: grid;
    gap: 4px;
    padding: 6px 2px;
  }

  .notice strong {
    font-size: 14px;
    font-weight: 600;
  }

  .notice span {
    color: var(--noop-muted);
    font-size: 12px;
    line-height: 1.45;
  }

  @media (prefers-reduced-motion: reduce) {
    .fill { transition: none; }
    .fill::before { animation: none; }
  }
`;

const sharedSheet = (() => {
  if (typeof CSSStyleSheet === "undefined" || !("replaceSync" in CSSStyleSheet.prototype)) {
    return null;
  }
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(styles);
  return sheet;
})();

function isUnavailable(state) {
  return !state || ["unavailable", "unknown"].includes(String(state.state).toLowerCase());
}

function numericState(state) {
  if (isUnavailable(state)) return null;
  const value = Number(state.state);
  return Number.isFinite(value) ? value : null;
}

function stateUnit(state) {
  const unit = state?.attributes?.unit_of_measurement;
  return typeof unit === "string" ? unit : "";
}

function formatScore(state) {
  if (isUnavailable(state)) return "—";
  const value = numericState(state);
  if (value === null) return String(state.state);
  const text = Number.isInteger(value) ? String(value) : value.toFixed(1);
  const unit = stateUnit(state);
  return unit === "%" ? `${text}%` : text;
}

function metricPercentage(state) {
  const value = numericState(state);
  return value === null ? 0 : Math.min(100, Math.max(0, value));
}

function formatBattery(state) {
  if (isUnavailable(state)) return "—";
  const value = numericState(state);
  if (value === null) return String(state.state);
  return `${Math.round(value)}${stateUnit(state) || "%"}`;
}

function formatSteps(state) {
  if (isUnavailable(state)) return "—";
  const value = numericState(state);
  if (value === null) return String(state.state);
  const unit = stateUnit(state);
  const text = Math.round(value).toLocaleString();
  return unit && unit.toLowerCase() !== "steps" ? `${text} ${unit}` : text;
}

function relativeTime(timestamp, now, strings) {
  if (!timestamp) return strings.unknown;
  const time = Date.parse(timestamp);
  if (!Number.isFinite(time)) return strings.unknown;
  const seconds = Math.max(0, Math.floor((now - time) / 1000));
  if (seconds < 10) return strings.justNow;
  if (seconds < 60) return strings.secondsAgo.replace("{n}", seconds);
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return strings.minutesAgo.replace("{n}", minutes);
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return strings.hoursAgo.replace("{n}", hours);
  return strings.daysAgo.replace("{n}", Math.floor(hours / 24));
}

function lastReportedAt(state) {
  return state?.last_reported ||
    state?.attributes?.last_reported ||
    state?.last_updated ||
    state?.last_changed;
}

function latestReportedAt(states) {
  return Object.values(states)
    .map(lastReportedAt)
    .filter((timestamp) => timestamp && Number.isFinite(Date.parse(timestamp)))
    .sort((a, b) => Date.parse(b) - Date.parse(a))[0];
}

function stringsFor(config) {
  return { ...STRINGS, ...(config?.text || {}) };
}

function findEntity(entityIds, tokens) {
  let best = null;
  for (const entityId of entityIds) {
    const name = entityId.toLowerCase().replace(/^sensor\./, "");
    if (!tokens.some((token) => name.endsWith(token))) continue;
    if (best === null || entityId.length < best.length) best = entityId;
  }
  return best;
}

class NoopCard extends HTMLElement {
  static getConfigElement() {
    return document.createElement("noop-card-editor");
  }

  static getStubConfig(hass) {
    const entityIds = Object.keys(hass?.states || {});
    const charge = findEntity(entityIds, DISCOVERY_TOKENS.charge);
    return { entities: charge ? { charge } : {} };
  }

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = null;
    this._hass = null;
    this._refreshTimer = null;
    this._resolved = null;
    this._resolveAt = 0;
    this._signature = "";
    this._mounted = false;
    this._strings = STRINGS;
  }

  setConfig(config) {
    if (!config || typeof config !== "object") {
      throw new Error("NOOP Card requires a configuration object.");
    }
    this._config = {
      ...config,
      entities: { ...(config.entities || {}) },
    };
    this._strings = stringsFor(this._config);
    this._resolved = null;
    this._signature = "";
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    this._render();
  }

  getCardSize() {
    return 3;
  }

  getGridOptions() {
    return { columns: 6, min_columns: 3 };
  }

  connectedCallback() {
    if (this._config) this._ensureRefresh();
  }

  disconnectedCallback() {
    this._stopRefresh();
  }

  _ensureRefresh() {
    if (this._refreshTimer !== null) return;
    this._refreshTimer = window.setInterval(() => {
      this._signature = "";
      this._render();
    }, 30000);
  }

  _stopRefresh() {
    if (this._refreshTimer !== null) {
      window.clearInterval(this._refreshTimer);
      this._refreshTimer = null;
    }
  }

  _entityId(key) {
    return this._resolved ? this._resolved[key] || null : null;
  }

  _resolveEntities() {
    const configured = this._config?.entities || {};
    const entityIds = Object.keys(this._hass?.states || {});
    const resolved = {};
    for (const key of METRIC_KEYS) {
      resolved[key] = configured[key] ||
        (key === "charge" ? this._config?.entity : null) ||
        findEntity(entityIds, DISCOVERY_TOKENS[key]);
    }
    resolved.sync = configured.sync || resolved.charge || findEntity(entityIds, DISCOVERY_TOKENS.charge);
    return resolved;
  }

  _maybeResolve() {
    const states = this._hass?.states || {};
    if (!this._resolved) {
      this._resolved = this._resolveEntities();
      this._resolveAt = Date.now();
      return;
    }
    const incomplete = Object.values(this._resolved).some((entityId) => !entityId || !states[entityId]);
    if (incomplete && Date.now() - this._resolveAt > 5000) {
      this._resolved = this._resolveEntities();
      this._resolveAt = Date.now();
    }
  }

  _findState(key) {
    const entityId = this._entityId(key);
    if (!entityId || !this._hass?.states) return null;
    return this._hass.states[entityId] || null;
  }

  _mount() {
    const metrics = METRIC_DEFINITIONS.map(({ key, className }) => `
      <div class="metric">
        <div class="circle ${className}" data-metric="${key}" role="img" aria-label="">
          <div class="fill" aria-hidden="true"></div>
          <span class="value"></span>
        </div>
        <div class="label" aria-hidden="true" data-label="${key}"></div>
      </div>
    `).join("");

    const meta = [
      `<span class="meta-item"><span class="meta-label" data-meta-label="sync"></span><strong data-field="sync"></strong></span>`,
      `<span class="meta-item"><span class="meta-label" data-meta-label="battery"></span><strong data-field="battery"></strong></span>`,
      `<span class="meta-item"><span class="meta-label" data-meta-label="steps"></span><strong data-field="steps"></strong></span>`,
    ].join("");

    this.shadowRoot.innerHTML = `
      <ha-card class="card">
        <div class="body">
          <div class="metrics">${metrics}</div>
          <div class="meta">${meta}</div>
        </div>
        <div class="notice" hidden>
          <strong></strong>
          <span></span>
        </div>
      </ha-card>
    `;
    if (sharedSheet) {
      this.shadowRoot.adoptedStyleSheets = [sharedSheet];
    } else {
      const style = document.createElement("style");
      style.textContent = styles;
      this.shadowRoot.prepend(style);
    }

    const card = this.shadowRoot.querySelector(".card");
    card.addEventListener("click", () => this._openDetails());
    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        this._openDetails();
      }
    });

    this._els = {
      card,
      body: this.shadowRoot.querySelector(".body"),
      notice: this.shadowRoot.querySelector(".notice"),
      noticeTitle: this.shadowRoot.querySelector(".notice strong"),
      noticeHint: this.shadowRoot.querySelector(".notice span"),
      sync: this.shadowRoot.querySelector("[data-field=sync]"),
      battery: this.shadowRoot.querySelector("[data-field=battery]"),
      steps: this.shadowRoot.querySelector("[data-field=steps]"),
      metaItems: {},
      labels: {},
      metrics: {},
    };
    for (const key of ["sync", "battery", "steps"]) {
      const field = this.shadowRoot.querySelector(`[data-field="${key}"]`);
      this._els.metaItems[key] = field.closest(".meta-item");
      this._els.metaItems[key].querySelector(".meta-label").textContent = this._strings[key];
    }
    for (const { key } of METRIC_DEFINITIONS) {
      const label = this.shadowRoot.querySelector(`[data-label="${key}"]`);
      label.textContent = this._strings[key];
      this._els.labels[key] = label;
      const circle = this.shadowRoot.querySelector(`[data-metric="${key}"]`);
      this._els.metrics[key] = {
        circle,
        value: circle.querySelector(".value"),
      };
    }
    this._mounted = true;
    this._signature = "";
  }

  _setInteractive(interactive) {
    const card = this._els.card;
    card.classList.toggle("is-static", !interactive);
    if (interactive) {
      card.setAttribute("role", "button");
      card.setAttribute("tabindex", "0");
      card.setAttribute("aria-label", this._strings.details);
    } else {
      card.removeAttribute("role");
      card.removeAttribute("tabindex");
      card.removeAttribute("aria-label");
    }
  }

  _detailEntityIds() {
    const states = this._hass?.states || {};
    const entities = [];
    for (const key of DETAIL_KEYS) {
      const entityId = this._config?.entities?.[key] || this._entityId(key);
      if (entityId && states[entityId]) entities.push(entityId);
    }

    if (!this._config?.entities?.heart_rate) {
      const heartRateEntity = Object.keys(states)
        .filter((entityId) => {
          const name = entityId.toLowerCase();
          return name.includes("noop") &&
            ["heart_rate", "heartrate", "pulse"].some((token) => name.endsWith(token));
        })
        .sort((a, b) => this._heartRateScore(states, a) - this._heartRateScore(states, b))[0];
      if (heartRateEntity) entities.push(heartRateEntity);
    }

    return [...new Set(entities)];
  }

  _heartRateScore(states, entityId) {
    const name = entityId.toLowerCase();
    if (isUnavailable(states[entityId])) return 10;
    if (name.endsWith("_heart_rate") && !name.includes("resting")) return 0;
    if (name.endsWith("_heartrate") || name.endsWith("_pulse")) return 1;
    if (name.includes("resting")) return 2;
    if (name.includes("avg") || name.includes("average")) return 3;
    return 4;
  }

  _fireMoreInfo(entityId) {
    if (!entityId) return;
    this.dispatchEvent(new CustomEvent("hass-more-info", {
      bubbles: true,
      composed: true,
      detail: { entityId },
    }));
  }

  async _openDetails() {
    const entities = this._detailEntityIds();
    if (!entities.length) return;

    const content = {
      type: "vertical-stack",
      cards: [
        {
          type: "entities",
          title: this._strings.popupCurrent,
          entities,
        },
        {
          type: "history-graph",
          title: this._strings.popupTrends,
          entities: entities.map((entity) => ({ entity })),
          hours_to_show: 24,
          show_names: true,
        },
      ],
    };

    if (this._hass?.services?.browser_mod?.popup) {
      this.dispatchEvent(new CustomEvent("ll-custom", {
        bubbles: true,
        composed: true,
        detail: {
          browser_mod: {
            service: "browser_mod.popup",
            data: {
              title: this._strings.popupTitle,
              content,
              initial_style: "wide",
            },
          },
        },
      }));
      return;
    }

    if (this._hass?.callService) {
      try {
        await this._hass.callService("browser_mod", "popup", {
          title: this._strings.popupTitle,
          content,
          initial_style: "wide",
        });
        return;
      } catch (error) {
        console.warn("NOOP Card could not open the browser_mod popup; using more-info.", error);
      }
    }

    this._fireMoreInfo(entities[0]);
  }

  _render() {
    if (!this.shadowRoot || !this._config) return;
    this._ensureRefresh();
    if (!this._mounted) this._mount();
    if (!this._hass) return;

    this._maybeResolve();

    const strings = (this._strings = stringsFor(this._config));
    const metricStates = {};
    const views = {};

    for (const { key } of METRIC_DEFINITIONS) {
      const state = this._findState(key);
      metricStates[key] = state;
      const available = !!state && !isUnavailable(state);
      const percent = metricPercentage(state);
      views[key] = {
        available,
        percent,
        full: percent >= 98,
        text: available ? formatScore(state) : "—",
        aria: !available
          ? strings.metricAriaUnavailable.replace("{label}", strings[key])
          : stateUnit(state) === "%"
            ? `${strings[key]}: ${formatScore(state)}`
            : strings.metricAria.replace("{label}", strings[key]).replace("{value}", formatScore(state)),
      };
    }

    const batteryState = this._findState("battery");
    const stepsState = this._findState("steps");
    const syncState = this._findState("sync");
    metricStates.battery = batteryState;
    metricStates.steps = stepsState;
    metricStates.sync = syncState;

    const syncSource = this._config?.entities?.sync
      ? lastReportedAt(syncState)
      : latestReportedAt(metricStates);

    const meta = {
      sync: relativeTime(syncSource, Date.now(), strings),
      battery: formatBattery(batteryState),
      steps: formatSteps(stepsState),
    };

    const anyData = Object.values(metricStates).some((state) => !!state);
    const signature = JSON.stringify({
      views: METRIC_DEFINITIONS.map(({ key }) => [views[key].text, views[key].percent, views[key].available]),
      meta,
      anyData,
      details: strings.details,
    });
    if (signature === this._signature) return;
    this._signature = signature;

    this._els.body.hidden = !anyData;
    this._els.notice.hidden = anyData;
    this._setInteractive(anyData);

    if (!anyData) {
      this._els.noticeTitle.textContent = strings.noSensors;
      this._els.noticeHint.textContent = strings.noSensorsHint;
      return;
    }

    for (const { key } of METRIC_DEFINITIONS) {
      const view = views[key];
      const metric = this._els.metrics[key];
      if (this._els.labels[key].textContent !== strings[key]) {
        this._els.labels[key].textContent = strings[key];
      }
      metric.circle.style.setProperty("--fill-height", `${view.percent}%`);
      metric.circle.style.setProperty("--crest-height", view.percent >= 25 && view.percent < 98 ? "12px" : "0px");
      metric.circle.classList.toggle("is-empty", view.percent === 0);
      metric.circle.classList.toggle("is-full", view.full);
      metric.circle.classList.toggle("is-unavailable", !view.available);
      if (metric.circle.getAttribute("aria-label") !== view.aria) {
        metric.circle.setAttribute("aria-label", view.aria);
      }
      if (metric.value.textContent !== view.text) metric.value.textContent = view.text;
    }

    for (const key of ["sync", "battery", "steps"]) {
      if (this._els.metaItems[key].querySelector(".meta-label").textContent !== strings[key]) {
        this._els.metaItems[key].querySelector(".meta-label").textContent = strings[key];
      }
      if (this._els[key].textContent !== meta[key]) this._els[key].textContent = meta[key];
      this._els.metaItems[key].classList.toggle("is-unavailable", meta[key] === "—");
    }
  }
}

customElements.define("noop-card", NoopCard);

class NoopCardEditor extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = {};
    this._baseConfig = {};
    this._hass = null;
    this._handleValueChanged = (event) => this._valueChanged(event);
    this._schema = [
      { name: "entity", field: "primaryEntity", optional: true },
      { name: "charge", field: "chargeEntity", optional: true },
      { name: "effort", field: "effortEntity", optional: true },
      { name: "rest", field: "restEntity", optional: true },
      { name: "battery", field: "batteryEntity", optional: true },
      { name: "steps", field: "stepsEntity", optional: true },
      { name: "sync", field: "syncEntity", optional: true },
      { name: "heart_rate", field: "heartRateEntity", optional: true },
    ];
  }

  setConfig(config) {
    this._baseConfig = { ...config };
    const entities = config.entities || {};
    this._config = {
      ...config,
      entity: config.entity || "",
      charge: entities.charge || "",
      effort: entities.effort || "",
      rest: entities.rest || "",
      battery: entities.battery || "",
      steps: entities.steps || "",
      sync: entities.sync || "",
      heart_rate: entities.heart_rate || "",
    };
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    this._render();
  }

  _schemaFor(config) {
    const strings = stringsFor(config);
    return this._schema.map((item) => ({
      name: item.name,
      selector: NOOP_ENTITY_SELECTOR,
      label: item.optional ? `${strings[item.field]} (${strings.optional})` : strings[item.field],
    }));
  }

  _render() {
    if (!this.shadowRoot.querySelector("ha-form")) {
      this.shadowRoot.innerHTML = `
        <style>
          ha-form { display: block; padding: 8px 0; }
        </style>
        <ha-form></ha-form>
      `;
    }

    const form = this.shadowRoot.querySelector("ha-form");
    form.hass = this._hass;
    form.schema = this._schemaFor(this._baseConfig);
    form.data = this._config;
    form.computeLabel = (schema) => schema.label;
    if (!form.hasAttribute("data-noop-listener")) {
      form.addEventListener("value-changed", this._handleValueChanged);
      form.setAttribute("data-noop-listener", "");
    }
  }

  _valueChanged(event) {
    const value = event.detail.value || {};
    const entities = {};
    for (const { name } of this._schema) {
      if (name !== "entity" && value[name]) entities[name] = value[name];
    }

    const config = { ...this._baseConfig, type: "custom:noop-card", entities };
    if (value.entity) config.entity = value.entity;
    else delete config.entity;
    if (!Object.keys(entities).length) delete config.entities;

    this._baseConfig = config;
    this._config = { ...config, ...Object.fromEntries(Object.keys(entities).map((key) => [key, entities[key]])) };
    this._config.entity = config.entity || "";
    this._render();
    this.dispatchEvent(new CustomEvent("config-changed", {
      detail: { config },
      bubbles: true,
      composed: true,
    }));
  }
}

customElements.define("noop-card-editor", NoopCardEditor);

window.customCards = window.customCards || [];
window.customCards.push({
  type: "noop-card",
  name: "NOOP Metrics Card",
  description: "A compact card for NOOP charge, effort, rest, battery and steps.",
  preview: true,
});
