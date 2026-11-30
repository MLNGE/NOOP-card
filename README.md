# NOOP Card

<img src="logo.png" alt="NOOP logo" width="160">

A compact, wide Home Assistant Lovelace card for displaying NOOP charge, effort, rest, battery, steps, and the time since the last sync. Sensors are discovered from the `noop_push` integration; nothing needs to be configured for a single NOOP device.

The metric circles use each metric value as a percentage of a 100-point scale. For example, a charge value of `18` fills the circle to `18%`. The fill is a shaded liquid with two wave crests; the crest height scales with the level, so low and full levels stay readable. Motion is transform-only and removed when the system requests reduced motion.

This card is designed to work with the [NOOP Push Home Assistant integration](https://github.com/MLNGE/NOOP-push), which provides the NOOP entities shown by the card.

## Installation with HACS

1. Add this repository to HACS as a custom **Dashboard** repository.
2. Install **NOOP Card** from HACS.
3. Add the card resource under **Settings > Dashboards > Resources**:

   ```yaml
   url: /hacsfiles/noop-card/noop-card.js
   type: module
   ```

4. Add the card to your dashboard.

## Manual installation

1. Copy `noop-card.js` into your Home Assistant `/config/www/noop-card/` directory.
2. Add the resource under **Settings > Dashboards > Resources**:

   ```yaml
   url: /local/noop-card/noop-card.js
   type: module
   ```

3. Add the card to a dashboard using YAML mode.

After the card is added, it can also be configured through the visual card editor. The editor provides entity selectors filtered to the `noop_push` integration for the primary NOOP entity, charge, effort, rest, battery, steps, and sync. Every selector is optional: an empty selector keeps auto-discovery for that metric.

The visual editor is exposed through the card's `getConfigElement()` API, so Home Assistant can discover it when editing a `custom:noop-card`.

## Basic configuration

```yaml
type: custom:noop-card
```

With no configuration, the card resolves each sensor from the states that end in the NOOP Push entity names (`noop_charge`, `daily_effort`, `noop_rest`, `noop_battery`, `noop_steps`). If several NOOP devices exist, set the entities explicitly. `entity` is a shortcut for the charge sensor.

## Explicit entity configuration

Use explicit mappings when the card is used with several NOOP devices or when entity IDs differ:

```yaml
type: custom:noop-card
entity: sensor.noop_tim_noop_charge
entities:
  charge: sensor.noop_tim_noop_charge
  effort: sensor.noop_tim_daily_effort
  rest: sensor.noop_tim_noop_rest
  battery: sensor.noop_b3207b93_5202_419c_a6c0_13a6eb61cd92_noop_battery
  steps: sensor.noop_b3207b93_5202_419c_a6c0_13a6eb61cd92_noop_steps
  sync: sensor.noop_tim_noop_charge
```

The sync timestamp uses the newest report from the resolved NOOP entities and reads `last_reported` (including integrations that expose it as an attribute), falling back to `last_updated` and `last_changed`. An explicitly configured `sync` entity overrides this behavior. The relative time refreshes every 30 seconds.

A missing or `unavailable` sensor shows an em dash and a dashed ring instead of removing the card. When no NOOP sensor is found at all, the card shows a setup hint pointing at the editor.

Click or press Enter on the card to open NOOP details. When `browser_mod` is installed, the popup includes current values and 24-hour history graphs. Configure `entities.heart_rate` to include a heart-rate sensor; otherwise the card prefers the live NOOP heart-rate entity and ignores unavailable average/resting sensors. Without `browser_mod`, clicking opens the charge entity's standard Home Assistant more-info dialog.

## Theme integration

The card uses Home Assistant card tokens: `--ha-card-background`, `--ha-card-border-radius`, `--ha-card-border-width`, `--ha-card-border-color` and `--ha-card-box-shadow`. Metric colors can be overridden with `--noop-charge`, `--noop-effort` and `--noop-rest` on the card element.

In the sections view the card asks for a six-column width (`min_columns: 3`), and its type, gauges and spacing scale with the card's own width rather than the browser window.

## Text overrides

Card copy can be localized or reworded without editing the file:

```yaml
type: custom:noop-card
text:
  sync: Aktualisiert
  noSensors: Keine NOOP-Sensoren gefunden
```

The full key list is the `STRINGS` object at the top of `noop-card.js`.
