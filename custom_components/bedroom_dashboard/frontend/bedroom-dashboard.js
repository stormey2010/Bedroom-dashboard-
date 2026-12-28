/*
 * Bedroom Dashboard v2
 * A mobile-first Home Assistant panel. Everything is built once and then
 * patched in place on every state change, so sliders, sheets and scroll
 * position are never thrown away by a re-render.
 *
 * The original v1 design lives in ./classic and is served at /bedroom-classic.
 */

const VERSION = new URL(import.meta.url).searchParams.get("v") || "dev";
const STATIC = "/bedroom_dashboard_static";
const asset = (path) => `${STATIC}/${path}?v=${VERSION}`;

/* ------------------------------------------------------------------ */
/* Room configuration                                                  */
/* ------------------------------------------------------------------ */

const OWNER = "Parker";

const LIGHTS = [
  { id: "light.all_lights", name: "All Lights", icon: "sparkles" },
  { id: "light.fan_light", name: "Fan Light", icon: "lightbulb", members: "fanLights" },
  { id: "light.corner_lamp", name: "Corner Lamp", icon: "lamp-floor" },
  { id: "light.nightstand_light_light", name: "Nightstand", icon: "lamp" },
  { id: "light.candle_warmer", name: "Candle Warmer", icon: "flame" },
];
const FAN_LIGHTS = [
  { id: "light.smart_rgbtw_bulb_3", name: "Fan Bulb 1", icon: "lightbulb" },
  { id: "light.fan_light_2_2", name: "Fan Bulb 2", icon: "lightbulb" },
];
const GROUP_MEMBERS = {
  "light.all_lights": ["light.fan_light", "light.corner_lamp", "light.nightstand_light_light"],
  "light.fan_light": ["light.smart_rgbtw_bulb_3", "light.fan_light_2_2"],
};
const FAN = {
  id: "fan.fan",
  speeds: [
    { label: "Off", level: 0 },
    { label: "Low", level: 1 },
    { label: "Med", level: 2 },
    { label: "High", level: 3 },
  ],
};
const SWATCHES = [
  [255, 80, 80], [255, 150, 60], [255, 214, 100], [90, 214, 140], [80, 150, 255], [170, 110, 255], [255, 120, 200],
];
const WHITE_PRESETS = [
  { label: "Candle", k: 2200 },
  { label: "Warm", k: 2700 },
  { label: "Neutral", k: 4000 },
  { label: "Day", k: 5500 },
];
const CURTAINS = [
  { id: "cover.left_curtain", name: "Left" },
  { id: "cover.right_curtain", name: "Right" },
];
const SECURITY = [
  { id: "binary_sensor.left_window", name: "Left Window", icon: "panel-left-open", kind: "opening" },
  { id: "binary_sensor.right_window", name: "Right Window", icon: "panel-right-open", kind: "opening" },
  { id: "binary_sensor.motion_sensor_occupancy", name: "Motion Detector", icon: "person-standing", kind: "motion" },
  { id: "binary_sensor.aqara_motion_sensor_p1_occupancy", name: "Aqara Motion", icon: "scan", kind: "motion" },
];
const PLUGS = [
  { id: "switch.airpods", name: "AirPods", icon: "headphones" },
  { id: "switch.bookshelf_plug", name: "Bookshelf", icon: "book-open" },
  { id: "switch.alexa_plug", name: "Alexa", icon: "speaker" },
  { id: "switch.computer_plug", name: "Computer", icon: "monitor", confirmOff: { title: "Cut computer power?", body: "Only do this if the PC is already off. Use Shut down for a running PC." } },
  { id: "switch.3d_printer_plug", name: "3D Printer", icon: "printer", confirmOff: { title: "Cut printer power?", body: "Make sure the printer is idle before cutting power." } },
];
const MEDIA = { id: "media_player.parker_s_echo_dot", name: "Echo Dot" };
const MODES = [
  { id: "input_boolean.automations", name: "Automations", icon: "zap", hint: "Room runs on its own" },
  { id: "input_boolean.guest_mode", name: "Guest Mode", icon: "users", hint: "Pause personal routines" },
];
const CLIMATE = {
  temp: "sensor.room_temperature_sensor",
  humidity: "sensor.room_humidity_sensor_humidity",
  presence: "binary_sensor.bedroom_presence_sensor_occupancy",
};
const PC = {
  wake: "button.wake_on_lan_d8_43_ae_6e_e7_88",
  shutdown: "button.windows_pc_shutdown",
  plug: "switch.computer_plug",
};
const WALLY = {
  id: "vacuum.wally",
  status: "sensor.wally_status",
  battery: "sensor.wally_battery",
  cleaning: "binary_sensor.wally_cleaning",
  charging: "binary_sensor.wally_charging",
  error: "sensor.wally_vacuum_error",
  room: "sensor.wally_current_room",
  area: "sensor.wally_cleaning_area",
  time: "sensor.wally_cleaning_time",
  water: "binary_sensor.wally_water_box_attached",
  mop: "binary_sensor.wally_mop_attached",
  shortage: "binary_sensor.wally_water_shortage",
  lastClean: "sensor.wally_last_clean_end",
  volume: "number.wally_volume",
  dnd: "switch.wally_do_not_disturb",
  dndBegin: "time.wally_do_not_disturb_begin",
  dndEnd: "time.wally_do_not_disturb_end",
  emptyScript: "script.empty_dust_din",
  selects: [
    { id: "select.wally_mop_intensity", label: "Mop intensity" },
    { id: "select.wally_mop_mode", label: "Mop mode" },
    { id: "select.wally_selected_map", label: "Map" },
  ],
  // Typical replacement intervals (hours) so the bars mean something.
  maintenance: [
    { id: "sensor.wally_main_brush_time_left", label: "Main brush", life: 300 },
    { id: "sensor.wally_side_brush_time_left", label: "Side brush", life: 200 },
    { id: "sensor.wally_filter_time_left", label: "Filter", life: 150 },
    { id: "sensor.wally_sensor_time_left", label: "Sensors", life: 30 },
  ],
};
const SUCTION = ["quiet", "balanced", "turbo", "max", "gentle"];

const ALL_ENTITIES = new Set([
  ...LIGHTS.map((l) => l.id), ...FAN_LIGHTS.map((l) => l.id),
  ...Object.keys(GROUP_MEMBERS), ...Object.values(GROUP_MEMBERS).flat(),
  FAN.id, ...CURTAINS.map((c) => c.id), ...SECURITY.map((s) => s.id), ...PLUGS.map((p) => p.id),
  MEDIA.id, ...MODES.map((m) => m.id), ...Object.values(CLIMATE), PC.plug,
  ...Object.values(WALLY).filter((v) => typeof v === "string" && v.includes(".")),
  ...WALLY.selects.map((s) => s.id), ...WALLY.maintenance.map((m) => m.id),
]);

/** Only the icons this dashboard uses (from Lucide, ISC licence). Inline, so they paint instantly. */
const ICONS = {
  "arrow-down-to-line": "<path d=\"M12 17V3\"/><path d=\"m6 11 6 6 6-6\"/><path d=\"M19 21H5\"/>",
  "arrow-up-from-line": "<path d=\"m18 9-6-6-6 6\"/><path d=\"M12 3v14\"/><path d=\"M5 21h14\"/>",
  "battery": "<path d=\"M 22 14 L 22 10\"/><rect x=\"2\" y=\"6\" width=\"16\" height=\"12\" rx=\"2\"/>",
  "battery-charging": "<path d=\"m11 7-3 5h4l-3 5\"/><path d=\"M14.856 6H16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.935\"/><path d=\"M22 14v-4\"/><path d=\"M5.14 18H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h2.936\"/>",
  "battery-low": "<path d=\"M22 14v-4\"/><path d=\"M6 14v-4\"/><rect x=\"2\" y=\"6\" width=\"16\" height=\"12\" rx=\"2\"/>",
  "bed": "<path d=\"M2 4v16\"/><path d=\"M2 8h18a2 2 0 0 1 2 2v10\"/><path d=\"M2 17h20\"/><path d=\"M6 8v9\"/>",
  "blinds": "<path d=\"M3 3h18\"/><path d=\"M20 7H8\"/><path d=\"M20 11H8\"/><path d=\"M10 19h10\"/><path d=\"M8 15h12\"/><path d=\"M4 3v14\"/><circle cx=\"4\" cy=\"19\" r=\"2\"/>",
  "book-open": "<path d=\"M12 7v14\"/><path d=\"M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z\"/>",
  "check": "<path d=\"M20 6 9 17l-5-5\"/>",
  "droplets": "<path d=\"M7 16.3c2.2 0 4-1.83 4-4.05 0-1.16-.57-2.26-1.71-3.19S7.29 6.75 7 5.3c-.29 1.45-1.14 2.84-2.29 3.76S3 11.1 3 12.25c0 2.22 1.8 4.05 4 4.05z\"/><path d=\"M12.56 6.6A10.97 10.97 0 0 0 14 3.02c.5 2.5 2 4.9 4 6.5s3 3.5 3 5.5a6.98 6.98 0 0 1-11.91 4.97\"/>",
  "fan": "<path d=\"M10.827 16.379a6.082 6.082 0 0 1-8.618-7.002l5.412 1.45a6.082 6.082 0 0 1 7.002-8.618l-1.45 5.412a6.082 6.082 0 0 1 8.618 7.002l-5.412-1.45a6.082 6.082 0 0 1-7.002 8.618l1.45-5.412Z\"/><path d=\"M12 12v.01\"/>",
  "flame": "<path d=\"M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z\"/>",
  "focus": "<circle cx=\"12\" cy=\"12\" r=\"3\"/><path d=\"M3 7V5a2 2 0 0 1 2-2h2\"/><path d=\"M17 3h2a2 2 0 0 1 2 2v2\"/><path d=\"M21 17v2a2 2 0 0 1-2 2h-2\"/><path d=\"M7 21H5a2 2 0 0 1-2-2v-2\"/>",
  "headphones": "<path d=\"M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3\"/>",
  "house": "<path d=\"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8\"/><path d=\"M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\"/>",
  "lamp": "<path d=\"M12 12v6\"/><path d=\"M4.077 10.615A1 1 0 0 0 5 12h14a1 1 0 0 0 .923-1.385l-3.077-7.384A2 2 0 0 0 15 2H9a2 2 0 0 0-1.846 1.23Z\"/><path d=\"M8 20a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v1a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1z\"/>",
  "lamp-floor": "<path d=\"M12 10v12\"/><path d=\"M17.929 7.629A1 1 0 0 1 17 9H7a1 1 0 0 1-.928-1.371l2-5A1 1 0 0 1 9 2h6a1 1 0 0 1 .928.629z\"/><path d=\"M9 22h6\"/>",
  "layout-grid": "<rect width=\"7\" height=\"7\" x=\"3\" y=\"3\" rx=\"1\"/><rect width=\"7\" height=\"7\" x=\"14\" y=\"3\" rx=\"1\"/><rect width=\"7\" height=\"7\" x=\"14\" y=\"14\" rx=\"1\"/><rect width=\"7\" height=\"7\" x=\"3\" y=\"14\" rx=\"1\"/>",
  "lightbulb": "<path d=\"M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5\"/><path d=\"M9 18h6\"/><path d=\"M10 22h4\"/>",
  "megaphone": "<path d=\"M11 6a13 13 0 0 0 8.4-2.8A1 1 0 0 1 21 4v12a1 1 0 0 1-1.6.8A13 13 0 0 0 11 14H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z\"/><path d=\"M6 14a12 12 0 0 0 2.4 7.2 2 2 0 0 0 3.2-2.4A8 8 0 0 1 10 14\"/><path d=\"M8 6v8\"/>",
  "menu": "<path d=\"M4 12h16\"/><path d=\"M4 18h16\"/><path d=\"M4 6h16\"/>",
  "monitor": "<rect width=\"20\" height=\"14\" x=\"2\" y=\"3\" rx=\"2\"/><line x1=\"8\" x2=\"16\" y1=\"21\" y2=\"21\"/><line x1=\"12\" x2=\"12\" y1=\"17\" y2=\"21\"/>",
  "moon": "<path d=\"M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z\"/>",
  "music-2": "<circle cx=\"8\" cy=\"18\" r=\"4\"/><path d=\"M12 18V2l7 4\"/>",
  "panel-left-open": "<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M9 3v18\"/><path d=\"m14 9 3 3-3 3\"/>",
  "panel-right-open": "<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M15 3v18\"/><path d=\"m10 15-3-3 3-3\"/>",
  "pause": "<rect x=\"14\" y=\"4\" width=\"4\" height=\"16\" rx=\"1\"/><rect x=\"6\" y=\"4\" width=\"4\" height=\"16\" rx=\"1\"/>",
  "person-standing": "<circle cx=\"12\" cy=\"5\" r=\"1\"/><path d=\"m9 20 3-6 3 6\"/><path d=\"m6 8 6 2 6-2\"/><path d=\"M12 10v4\"/>",
  "play": "<polygon points=\"6 3 20 12 6 21 6 3\"/>",
  "plug": "<path d=\"M12 22v-5\"/><path d=\"M9 8V2\"/><path d=\"M15 8V2\"/><path d=\"M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8Z\"/>",
  "power": "<path d=\"M12 2v10\"/><path d=\"M18.4 6.6a9 9 0 1 1-12.77.04\"/>",
  "power-off": "<path d=\"M18.36 6.64A9 9 0 0 1 20.77 15\"/><path d=\"M6.16 6.16a9 9 0 1 0 12.68 12.68\"/><path d=\"M12 2v4\"/><path d=\"m2 2 20 20\"/>",
  "printer": "<path d=\"M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2\"/><path d=\"M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6\"/><rect x=\"6\" y=\"14\" width=\"12\" height=\"8\" rx=\"1\"/>",
  "radar": "<path d=\"M19.07 4.93A10 10 0 0 0 6.99 3.34\"/><path d=\"M4 6h.01\"/><path d=\"M2.29 9.62A10 10 0 1 0 21.31 8.35\"/><path d=\"M16.24 7.76A6 6 0 1 0 8.23 16.67\"/><path d=\"M12 18h.01\"/><path d=\"M17.99 11.66A6 6 0 0 1 15.77 16.67\"/><circle cx=\"12\" cy=\"12\" r=\"2\"/><path d=\"m13.41 10.59 5.66-5.66\"/>",
  "scan": "<path d=\"M3 7V5a2 2 0 0 1 2-2h2\"/><path d=\"M17 3h2a2 2 0 0 1 2 2v2\"/><path d=\"M21 17v2a2 2 0 0 1-2 2h-2\"/><path d=\"M7 21H5a2 2 0 0 1-2-2v-2\"/>",
  "send-horizontal": "<path d=\"M3.714 3.048a.498.498 0 0 0-.683.627l2.843 7.627a2 2 0 0 1 0 1.396l-2.842 7.627a.498.498 0 0 0 .682.627l18-8.5a.5.5 0 0 0 0-.904z\"/><path d=\"M6 12h16\"/>",
  "settings-2": "<path d=\"M14 17H5\"/><path d=\"M19 7h-9\"/><circle cx=\"17\" cy=\"17\" r=\"3\"/><circle cx=\"7\" cy=\"7\" r=\"3\"/>",
  "shield-check": "<path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\"/><path d=\"m9 12 2 2 4-4\"/>",
  "skip-back": "<polygon points=\"19 20 9 12 19 4 19 20\"/><line x1=\"5\" x2=\"5\" y1=\"19\" y2=\"5\"/>",
  "skip-forward": "<polygon points=\"5 4 15 12 5 20 5 4\"/><line x1=\"19\" x2=\"19\" y1=\"5\" y2=\"19\"/>",
  "sliders-horizontal": "<line x1=\"21\" x2=\"14\" y1=\"4\" y2=\"4\"/><line x1=\"10\" x2=\"3\" y1=\"4\" y2=\"4\"/><line x1=\"21\" x2=\"12\" y1=\"12\" y2=\"12\"/><line x1=\"8\" x2=\"3\" y1=\"12\" y2=\"12\"/><line x1=\"21\" x2=\"16\" y1=\"20\" y2=\"20\"/><line x1=\"12\" x2=\"3\" y1=\"20\" y2=\"20\"/><line x1=\"14\" x2=\"14\" y1=\"2\" y2=\"6\"/><line x1=\"8\" x2=\"8\" y1=\"10\" y2=\"14\"/><line x1=\"16\" x2=\"16\" y1=\"18\" y2=\"22\"/>",
  "sparkles": "<path d=\"M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z\"/><path d=\"M20 3v4\"/><path d=\"M22 5h-4\"/><path d=\"M4 17v2\"/><path d=\"M5 18H3\"/>",
  "speaker": "<rect width=\"16\" height=\"20\" x=\"4\" y=\"2\" rx=\"2\"/><path d=\"M12 6h.01\"/><circle cx=\"12\" cy=\"14\" r=\"4\"/><path d=\"M12 14h.01\"/>",
  "sun": "<circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M12 2v2\"/><path d=\"M12 20v2\"/><path d=\"m4.93 4.93 1.41 1.41\"/><path d=\"m17.66 17.66 1.41 1.41\"/><path d=\"M2 12h2\"/><path d=\"M20 12h2\"/><path d=\"m6.34 17.66-1.41 1.41\"/><path d=\"m19.07 4.93-1.41 1.41\"/>",
  "thermometer": "<path d=\"M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z\"/>",
  "trash-2": "<path d=\"M3 6h18\"/><path d=\"M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6\"/><path d=\"M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2\"/><line x1=\"10\" x2=\"10\" y1=\"11\" y2=\"17\"/><line x1=\"14\" x2=\"14\" y1=\"11\" y2=\"17\"/>",
  "triangle-alert": "<path d=\"m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3\"/><path d=\"M12 9v4\"/><path d=\"M12 17h.01\"/>",
  "users": "<path d=\"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2\"/><path d=\"M16 3.128a4 4 0 0 1 0 7.744\"/><path d=\"M22 21v-2a4 4 0 0 0-3-3.87\"/><circle cx=\"9\" cy=\"7\" r=\"4\"/>",
  "volume-2": "<path d=\"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z\"/><path d=\"M16 9a5 5 0 0 1 0 6\"/><path d=\"M19.364 18.364a9 9 0 0 0 0-12.728\"/>",
  "volume-x": "<path d=\"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z\"/><line x1=\"22\" x2=\"16\" y1=\"9\" y2=\"15\"/><line x1=\"16\" x2=\"22\" y1=\"9\" y2=\"15\"/>",
  "wind": "<path d=\"M12.8 19.6A2 2 0 1 0 14 16H2\"/><path d=\"M17.5 8a2.5 2.5 0 1 1 2 4H2\"/><path d=\"M9.8 4.4A2 2 0 1 1 11 8H2\"/>",
  "x": "<path d=\"M18 6 6 18\"/><path d=\"m6 6 12 12\"/>",
  "zap": "<path d=\"M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z\"/>",
};

/* ------------------------------------------------------------------ */
/* Small DOM helpers                                                   */
/* ------------------------------------------------------------------ */

function h(tag, props, ...kids) {
  const node = document.createElement(tag);
  if (props) {
    for (const [key, value] of Object.entries(props)) {
      if (value == null || value === false) continue;
      if (key === "class") node.className = value;
      else if (key === "text") node.textContent = value;
      else if (key === "style") node.style.cssText = value;
      else if (key.startsWith("on")) node.addEventListener(key.slice(2), value);
      else if (key in node && typeof value !== "string") node[key] = value;
      else node.setAttribute(key, value === true ? "" : value);
    }
  }
  for (const kid of kids.flat()) {
    if (kid == null || kid === false) continue;
    node.appendChild(typeof kid === "string" ? document.createTextNode(kid) : kid);
  }
  return node;
}

function paintIcon(holder) {
  const name = holder.dataset.i;
  if (holder.dataset.painted === name) return;
  const body = ICONS[name];
  if (!body) { console.warn("[bedroom-dashboard] missing icon", name); return; }
  holder.innerHTML = `<svg viewBox="0 0 24 24" stroke-width="2" aria-hidden="true">${body}</svg>`;
  holder.dataset.painted = name;
}
/** An icon slot. Swap it later with setIcon(). */
function ic(name, cls = "") {
  const span = h("span", { class: `ic ${cls}`.trim() });
  span.dataset.i = name;
  paintIcon(span);
  return span;
}
function setIcon(holder, name) {
  if (holder.dataset.i === name) return;
  holder.dataset.i = name;
  paintIcon(holder);
}
function setText(node, value) {
  const s = String(value);
  if (node.textContent !== s) node.textContent = s;
}
function haptic(ms = 8) {
  try { navigator.vibrate?.(ms); } catch (_) { /* not supported */ }
}
/** Run fn at most once per `wait` ms while called repeatedly; the last call always lands. */
function throttle(fn, wait) {
  let last = 0; let timer = null; let args = null;
  const run = () => { last = Date.now(); timer = null; const a = args; args = null; fn(...a); };
  const call = (...a) => {
    args = a;
    if (timer) return;
    const remaining = wait - (Date.now() - last);
    if (remaining <= 0) run(); else timer = setTimeout(run, remaining);
  };
  call.cancel = () => { clearTimeout(timer); timer = null; args = null; };
  return call;
}
function clamp(n, lo, hi) { return Math.min(hi, Math.max(lo, n)); }
function titleCase(s) {
  return String(s ?? "").replace(/_/g, " ").replace(/(^|\s)\S/g, (c) => c.toUpperCase());
}

/** Approximate RGB for a colour temperature (Tanner Helland). */
function kelvinToRgb(k) {
  const t = clamp(k, 1000, 40000) / 100;
  let r; let g; let b;
  if (t <= 66) {
    r = 255;
    g = 99.4708025861 * Math.log(t) - 161.1195681661;
    b = t <= 19 ? 0 : 138.5177312231 * Math.log(t - 10) - 305.0447927307;
  } else {
    r = 329.698727446 * Math.pow(t - 60, -0.1332047592);
    g = 288.1221695283 * Math.pow(t - 60, -0.0755148492);
    b = 255;
  }
  return [r, g, b].map((v) => Math.round(clamp(v, 0, 255)));
}

/* ------------------------------------------------------------------ */
/* The dashboard                                                       */
/* ------------------------------------------------------------------ */

function createDashboard(host, root) {
  let hass = null;
  const updaters = new Set();
  let sheetUpdaters = new Set();
  let frame = 0;

  /** Re-run every updater on the next animation frame. */
  function schedule() {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      updaters.forEach((fn) => fn());
      sheetUpdaters.forEach((fn) => fn());
    });
  }
  function bind(fn, set = updaters) { set.add(fn); if (hass) fn(); return fn; }

  /* ---------------- State + optimistic updates ---------------- */

  const optimisticTimers = new Map();
  const optimistic = new Proxy({}, {
    set(target, entityId, value) {
      target[entityId] = value;
      clearTimeout(optimisticTimers.get(entityId));
      optimisticTimers.set(entityId, setTimeout(() => { clearOptimistic(entityId); schedule(); }, 8000));
      return true;
    },
  });
  function clearOptimistic(id) {
    delete optimistic[id];
    clearTimeout(optimisticTimers.get(id));
    optimisticTimers.delete(id);
  }

  function getRaw(id) {
    const base = hass?.states?.[id];
    const over = optimistic[id];
    if (!base && !over) return null;
    if (!base) return over;
    if (!over) return base;
    return {
      ...base,
      state: over.state !== undefined ? over.state : base.state,
      attributes: { ...base.attributes, ...(over.attributes || {}) },
    };
  }
  /** Light groups derive on/off from their members, so they never lag behind. */
  function get(id) {
    const entity = getRaw(id);
    const members = GROUP_MEMBERS[id];
    if (!members?.length) return entity;
    const live = members.map(get).filter((m) => !unavailable(m));
    if (!live.length) return entity;
    return {
      ...(entity || {}),
      state: live.some((m) => m.state === "on") ? "on" : "off",
      attributes: entity?.attributes || {},
    };
  }
  function unavailable(e) { return !e || e.state === "unavailable" || e.state === "unknown"; }
  function isOn(e) { return !!e && e.state === "on"; }
  function val(id, fallback = "—") { const e = get(id); return unavailable(e) ? fallback : e.state; }
  function num(id) {
    const e = get(id);
    if (unavailable(e)) return null;
    const n = parseFloat(e.state);
    return Number.isFinite(n) ? n : null;
  }

  function lightTargets(entityId) {
    const out = new Set();
    const add = (id) => { if (out.has(id)) return; out.add(id); (GROUP_MEMBERS[id] || []).forEach(add); };
    add(entityId);
    return [...out];
  }
  function applyOptimistic(ids, state, attributes = {}, confirm = attributes) {
    ids.forEach((id) => {
      const current = get(id);
      optimistic[id] = {
        ...(current || {}),
        state,
        attributes: { ...(current?.attributes || {}), ...attributes },
        // Only the values this action chose are used to confirm it.
        predictedAttributes: confirm,
      };
    });
    schedule();
  }
  function optimisticMatches(id, real) {
    const predicted = optimistic[id];
    if (!predicted || !real || predicted.state !== real.state) return false;
    const same = (a, b) => {
      if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((v, i) => same(v, b[i]));
      if (typeof a === "number" && typeof b === "number") return Math.abs(a - b) <= 0.011;
      return a === b;
    };
    return Object.entries(predicted.predictedAttributes || {}).every(([k, v]) => same(v, real.attributes?.[k]));
  }

  async function callService(domain, service, data = {}, affected = []) {
    if (!hass) { toast("Home Assistant is not connected", "error"); return false; }
    try {
      await hass.callService(domain, service, data);
      return true;
    } catch (err) {
      console.error("[bedroom-dashboard]", err);
      (affected.length ? affected : Object.keys(optimistic)).forEach(clearOptimistic);
      schedule();
      toast(err?.message || "Request failed", "error");
      return false;
    }
  }

  /* ---------------- Remembered brightness ---------------- */

  const BRIGHTNESS_KEY = "bedroom-dashboard:brightness";
  const lastBrightness = (() => {
    try { return new Map(Object.entries(JSON.parse(localStorage.getItem(BRIGHTNESS_KEY) || "{}"))); } catch (_) { return new Map(); }
  })();
  let saveTimer = 0;
  function rememberBrightness(states) {
    let changed = false;
    new Set(LIGHTS.flatMap((l) => lightTargets(l.id))).forEach((id) => {
      const e = states?.[id];
      const b = e?.state === "on" ? e.attributes?.brightness : null;
      if (b > 0 && lastBrightness.get(id) !== b) { lastBrightness.set(id, b); changed = true; }
    });
    if (!changed) return;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      try { localStorage.setItem(BRIGHTNESS_KEY, JSON.stringify(Object.fromEntries(lastBrightness))); } catch (_) { /* private mode */ }
    }, 1000);
  }

  /* ---------------- Actions ---------------- */

  async function toggle(id) {
    const domain = id.split(".")[0];
    if (!["light", "switch", "fan", "input_boolean"].includes(domain)) return;
    const next = isOn(get(id)) ? "off" : "on";
    const affected = domain === "light" ? lightTargets(id) : [id];
    haptic();
    if (domain === "light" && next === "on") {
      // Show each bulb at the level it comes back on at, not 100% then a jump.
      affected.forEach((target) => {
        const b = lastBrightness.get(target) ?? get(target)?.attributes?.brightness;
        applyOptimistic([target], "on", b ? { brightness: b, brightness_pct: Math.max(1, Math.round((b / 255) * 100)) } : {}, {});
      });
    } else {
      applyOptimistic(affected, next);
    }
    await callService(domain, "toggle", { entity_id: id }, affected);
  }
  function togglePlug(cfg) {
    const e = get(cfg.id);
    if (unavailable(e)) return;
    if (cfg.confirmOff && isOn(e)) {
      confirm(cfg.confirmOff.title, cfg.confirmOff.body, "Turn off", () => toggle(cfg.id), true);
      return;
    }
    toggle(cfg.id);
  }
  async function setBrightness(id, pct) {
    const affected = lightTargets(id);
    const brightness = Math.round(pct * 2.55);
    applyOptimistic(affected, "on", { brightness_pct: pct, brightness }, { brightness });
    await callService("light", "turn_on", { entity_id: id, brightness_pct: pct }, affected);
  }
  async function setKelvin(id, k) {
    const affected = lightTargets(id);
    applyOptimistic(affected, "on", { color_temp_kelvin: k, color_mode: "color_temp" }, { color_temp_kelvin: k });
    await callService("light", "turn_on", { entity_id: id, color_temp_kelvin: k }, affected);
  }
  async function setColor(id, rgb) {
    const affected = lightTargets(id);
    applyOptimistic(affected, "on", { rgb_color: rgb, color_mode: "rgb" }, { rgb_color: rgb });
    await callService("light", "turn_on", { entity_id: id, rgb_color: rgb }, affected);
  }
  function fanPercentage(level) {
    if (level <= 0) return 0;
    const step = Number(get(FAN.id)?.attributes?.percentage_step);
    const exact = Number.isFinite(step) && step > 0 ? step : 100 / 3;
    return Math.min(100, exact * level);
  }
  function fanLevel(e) {
    if (!isOn(e)) return 0;
    const pct = e?.attributes?.percentage ?? 0;
    let best = 1;
    FAN.speeds.forEach((s) => {
      if (s.level > 0 && Math.abs(pct - fanPercentage(s.level)) < Math.abs(pct - fanPercentage(best))) best = s.level;
    });
    return best;
  }
  async function setFan(level) {
    haptic();
    if (level <= 0) {
      applyOptimistic([FAN.id], "off", { percentage: 0 });
      await callService("fan", "turn_off", { entity_id: FAN.id }, [FAN.id]);
      return;
    }
    const pct = fanPercentage(level);
    const wasOn = isOn(get(FAN.id));
    applyOptimistic([FAN.id], "on", { percentage: pct });
    await callService("fan", wasOn ? "set_percentage" : "turn_on", { entity_id: FAN.id, percentage: pct }, [FAN.id]);
  }
  async function curtains(open) {
    haptic();
    const ids = CURTAINS.map((c) => c.id);
    applyOptimistic(ids, open ? "open" : "closed");
    await callService("script", open ? "curtains_silent_open" : "curtains_silent_close", {}, ids);
  }
  async function vacuum(service) {
    haptic();
    const next = { start: "cleaning", clean_spot: "cleaning", pause: "paused", return_to_base: "returning" }[service];
    if (next) applyOptimistic([WALLY.id], next);
    if (await callService("vacuum", service, { entity_id: WALLY.id }, [WALLY.id]) && service === "locate") {
      toast("Wally is saying hi", "ok");
    }
  }
  async function setSuction(speed) {
    haptic();
    applyOptimistic([WALLY.id], get(WALLY.id)?.state || "idle", { fan_speed: speed });
    await callService("vacuum", "set_fan_speed", { entity_id: WALLY.id, fan_speed: speed }, [WALLY.id]);
  }
  async function emptyDustbin() {
    if (await callService("script", "turn_on", { entity_id: WALLY.emptyScript })) toast("Emptying the dustbin", "ok");
  }
  async function selectOption(id, option) {
    optimistic[id] = { state: option };
    schedule();
    await callService("select", "select_option", { entity_id: id, option }, [id]);
  }
  async function setNumber(id, value) {
    optimistic[id] = { state: String(value) };
    schedule();
    await callService("number", "set_value", { entity_id: id, value }, [id]);
  }
  async function mediaCommand(service, data = {}) {
    const current = get(MEDIA.id);
    if (service === "media_play_pause") applyOptimistic([MEDIA.id], current?.state === "playing" ? "paused" : "playing");
    if (service === "volume_mute") applyOptimistic([MEDIA.id], current?.state || "idle", { is_volume_muted: !!data.is_volume_muted });
    await callService("media_player", service, { entity_id: MEDIA.id, ...data }, [MEDIA.id]);
  }
  async function setVolume(value) {
    applyOptimistic([MEDIA.id], get(MEDIA.id)?.state || "idle", { volume_level: value });
    await callService("media_player", "volume_set", { entity_id: MEDIA.id, volume_level: value }, [MEDIA.id]);
  }
  async function announce(message) {
    return callService("notify", "alexa_media", { message, target: [MEDIA.id], data: { type: "announce" } });
  }
  async function wakePc() {
    haptic();
    if (await callService("button", "press", { entity_id: PC.wake })) toast("Wake signal sent", "ok");
  }
  function shutdownPc() {
    confirm("Shut down the PC?", "Windows will close your apps and shut down gracefully.", "Shut down", async () => {
      if (await callService("button", "press", { entity_id: PC.shutdown })) toast("Shutting down", "ok");
    }, true);
  }

  /* ---------------- Derived values ---------------- */

  function brightnessPct(e) {
    const a = e?.attributes;
    if (!a) return 100;
    if (a.brightness_pct != null) return Math.round(a.brightness_pct);
    if (a.brightness != null) return Math.max(1, Math.round((a.brightness / 255) * 100));
    return 100;
  }
  function kelvin(e) {
    const a = e?.attributes || {};
    if (a.color_temp_kelvin) return Math.round(a.color_temp_kelvin);
    if (a.color_temp) return Math.round(1000000 / a.color_temp);
    return 3000;
  }
  /** What colour the bulb is actually glowing, for the UI accents. */
  function lightRgb(e) {
    const a = e?.attributes || {};
    if (a.color_mode && a.color_mode !== "color_temp" && Array.isArray(a.rgb_color)) return a.rgb_color;
    if (a.color_temp_kelvin || a.color_temp) return kelvinToRgb(kelvin(e));
    if (Array.isArray(a.rgb_color)) return a.rgb_color;
    return [255, 196, 120];
  }
  function lightCaps(e) {
    const modes = e?.attributes?.supported_color_modes;
    if (!Array.isArray(modes) || !modes.length) return { temp: true, color: true };
    return {
      temp: modes.includes("color_temp"),
      color: modes.some((m) => ["hs", "rgb", "rgbw", "rgbww", "xy"].includes(m)),
    };
  }
  function curtainSummary() {
    const states = CURTAINS.map((c) => get(c.id)?.state).filter((s) => s && s !== "unavailable" && s !== "unknown");
    if (!states.length) return { label: "Unavailable", open: false, closed: false, moving: false };
    const moving = states.some((s) => s === "opening" || s === "closing");
    if (states.every((s) => s === "open" || s === "opening")) return { label: moving ? "Opening" : "Open", open: true, closed: false, moving };
    if (states.every((s) => s === "closed" || s === "closing")) return { label: moving ? "Closing" : "Closed", open: false, closed: true, moving };
    return { label: "Partly open", open: true, closed: false, moving };
  }
  function coverLabel(id) {
    const e = get(id);
    if (unavailable(e)) return "Unavailable";
    return { open: "Open", closed: "Closed", opening: "Opening…", closing: "Closing…" }[e.state] || titleCase(e.state);
  }
  function wallyInfo() {
    const vac = get(WALLY.id);
    const error = val(WALLY.error, "None");
    const hasError = !!error && !["none", "—", "no_error", "ok"].includes(String(error).toLowerCase());
    const cleaning = isOn(get(WALLY.cleaning)) || vac?.state === "cleaning";
    const charging = isOn(get(WALLY.charging));
    const status = val(WALLY.status, unavailable(vac) ? "Unavailable" : titleCase(vac?.state));
    const room = val(WALLY.room);
    return {
      vac,
      state: vac?.state,
      un: unavailable(vac),
      battery: num(WALLY.battery),
      cleaning,
      charging,
      hasError,
      error,
      label: hasError ? "Needs help" : cleaning ? "Cleaning" : vac?.state === "returning" ? "Heading home" : vac?.state === "paused" ? "Paused" : charging ? "Charging" : titleCase(status),
      room: room && room !== "—" ? titleCase(room) : `${OWNER}'s room`,
      fanSpeed: String(vac?.attributes?.fan_speed || "").toLowerCase(),
    };
  }
  function dateLabel(id) {
    const e = get(id);
    if (unavailable(e) || !e.state) return "—";
    const date = new Date(String(e.state).replace(" ", "T"));
    if (Number.isNaN(date.getTime())) return titleCase(e.state);
    const days = Math.floor((Date.now() - date.getTime()) / 86400000);
    const time = date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
    if (days <= 0 && new Date().getDate() === date.getDate()) return `Today ${time}`;
    if (days <= 1) return `Yesterday`;
    if (days < 7) return `${days} days ago`;
    return date.toLocaleDateString([], { month: "short", day: "numeric" });
  }

  /* ---------------- Toasts + confirm ---------------- */

  const toastBox = h("div", { class: "toasts", role: "status", "aria-live": "polite" });
  function toast(message, type = "error") {
    const node = h("div", { class: `toast ${type}` }, ic(type === "error" ? "triangle-alert" : "check"), h("span", { text: message }));
    toastBox.appendChild(node);
    setTimeout(() => { node.classList.add("leaving"); setTimeout(() => node.remove(), 260); }, 3200);
  }

  function confirm(title, body, action, onYes, danger = false) {
    openSheet({
      title,
      compact: true,
      build(content, close) {
        content.append(
          h("p", { class: "confirm-body", text: body }),
          h("div", { class: "confirm-actions" },
            h("button", { class: "btn ghost", type: "button", text: "Cancel", onclick: close }),
            h("button", { class: `btn ${danger ? "danger" : "primary"}`, type: "button", text: action, onclick: () => { close(); onYes(); } }),
          ),
        );
      },
    });
  }

  /* ---------------- Sheets (bottom sheet on phones, dialog on desktop) ---------------- */

  const sheetLayer = h("div", { class: "sheet-layer" });
  let activeSheet = null;
  function openSheet({ title, subtitle, build, compact = false, accent }) {
    closeSheet(true);
    sheetUpdaters = new Set();
    const titleNode = h("h2", { class: "sheet-title", text: title });
    const subNode = h("p", { class: "sheet-sub", text: subtitle || "" });
    const content = h("div", { class: "sheet-content" });
    const closeBtn = h("button", { class: "icon-btn", type: "button", "aria-label": "Close" }, ic("x"));
    const grab = h("div", { class: "sheet-grab" }, h("span"));
    const panel = h("div", { class: `sheet${compact ? " compact" : ""}`, role: "dialog", "aria-modal": "true", "aria-label": title },
      grab,
      h("header", { class: "sheet-head" }, h("div", null, titleNode, subtitle != null ? subNode : null), closeBtn),
      content,
    );
    if (accent) panel.style.setProperty("--accent", accent);
    const backdrop = h("div", { class: "sheet-backdrop" });
    const wrap = h("div", { class: "sheet-wrap" }, backdrop, panel);
    const close = () => closeSheet();
    backdrop.addEventListener("click", close);
    closeBtn.addEventListener("click", close);

    // Swipe down to dismiss.
    let startY = null; let dy = 0;
    const down = (ev) => { startY = ev.clientY; dy = 0; panel.classList.add("dragging"); grab.setPointerCapture?.(ev.pointerId); };
    const move = (ev) => { if (startY == null) return; dy = Math.max(0, ev.clientY - startY); panel.style.transform = `translateY(${dy}px)`; };
    const up = () => {
      if (startY == null) return;
      startY = null;
      panel.classList.remove("dragging");
      panel.style.transform = "";
      if (dy > 90) close();
    };
    grab.addEventListener("pointerdown", down);
    grab.addEventListener("pointermove", move);
    grab.addEventListener("pointerup", up);
    grab.addEventListener("pointercancel", up);

    build(content, close, { setTitle: (t) => setText(titleNode, t), setSubtitle: (t) => setText(subNode, t) });
    sheetLayer.replaceChildren(wrap);
    activeSheet = wrap;
    void wrap.offsetHeight; // commit the closed position so the opening animates
    wrap.classList.add("open");
    host.classList.add("sheet-open");
    panel.tabIndex = -1;
    setTimeout(() => panel.focus({ preventScroll: true }), 50);
  }
  function closeSheet(immediate = false) {
    const wrap = activeSheet;
    if (!wrap) return;
    activeSheet = null;
    sheetUpdaters = new Set();
    host.classList.remove("sheet-open");
    if (immediate) { wrap.remove(); return; }
    wrap.classList.remove("open");
    setTimeout(() => wrap.remove(), 320);
  }
  const onKey = (ev) => { if (ev.key === "Escape" && activeSheet) closeSheet(); };
  window.addEventListener("keydown", onKey);

  /* ---------------- Reusable controls ---------------- */

  function switchEl(extra = "") {
    return h("span", { class: `switch ${extra}`.trim(), "aria-hidden": "true" }, h("span"));
  }

  /** Styled native range input: accessible, touch friendly. */
  function range({ min, max, step = 1, cls = "", label, onInput, onChange }) {
    const input = h("input", { type: "range", min: String(min), max: String(max), step: String(step), class: `range ${cls}`.trim(), "aria-label": label });
    const paint = () => {
      const pct = ((Number(input.value) - min) / (max - min)) * 100;
      input.style.setProperty("--pct", `${pct}%`);
    };
    let active = false;
    input.addEventListener("pointerdown", () => { active = true; });
    input.addEventListener("input", () => { active = true; paint(); onInput?.(Number(input.value)); });
    input.addEventListener("change", () => { active = false; paint(); onChange?.(Number(input.value)); });
    input.addEventListener("pointerup", () => { setTimeout(() => { active = false; }, 300); });
    return {
      el: input,
      set(v) { if (active) return; const s = String(v); if (input.value !== s) input.value = s; paint(); },
    };
  }

  /** Segmented control with a sliding thumb. */
  function segmented(options, { onPick, cls = "" }) {
    const thumb = h("span", { class: "seg-thumb" });
    const buttons = options.map((opt) => h("button", { type: "button", class: "seg-btn", text: opt.label, onclick: () => onPick(opt.value) }));
    const el = h("div", { class: `seg none ${cls}`.trim(), role: "radiogroup" }, thumb, buttons);
    el.style.setProperty("--n", String(options.length));
    return {
      el,
      set(value) {
        const idx = options.findIndex((o) => o.value === value);
        el.classList.toggle("none", idx < 0);
        el.style.setProperty("--i", String(Math.max(0, idx)));
        buttons.forEach((b, i) => { b.classList.toggle("active", i === idx); b.setAttribute("aria-checked", String(i === idx)); });
      },
    };
  }

  /**
   * A light tile: tap toggles, drag sideways sets brightness, the corner
   * button opens the full controls. The tile fills up like a glass.
   */
  function lightTile(cfg, set = updaters) {
    const iconEl = ic(cfg.icon);
    const name = h("div", { class: "tile-name", text: cfg.name });
    const meta = h("div", { class: "tile-meta" });
    const fill = h("div", { class: "light-fill" });
    const more = h("button", { class: "tile-more", type: "button", "aria-label": `${cfg.name} settings` }, ic(cfg.members ? "layout-grid" : "sliders-horizontal"));
    const tile = h("div", { class: "tile light-tile", role: "button", tabindex: "0", "aria-label": cfg.name },
      fill,
      h("div", { class: "tile-top" }, h("div", { class: "tile-icon" }, iconEl), more),
      h("div", { class: "tile-text" }, name, meta),
    );

    let drag = null;
    let preview = null;
    let sent = null;
    const sendLive = throttle((pct) => { sent = pct; setBrightness(cfg.id, pct); }, 180);
    more.addEventListener("pointerdown", (ev) => ev.stopPropagation());
    more.addEventListener("click", (ev) => { ev.stopPropagation(); openLightSheet(cfg); });

    tile.addEventListener("pointerdown", (ev) => {
      if (ev.button !== 0 || unavailable(get(cfg.id))) return;
      const e = get(cfg.id);
      drag = { x: ev.clientX, y: ev.clientY, id: ev.pointerId, start: isOn(e) ? brightnessPct(e) : 0, mode: null, width: tile.offsetWidth };
      tile.classList.add("pressed");
    });
    tile.addEventListener("pointermove", (ev) => {
      if (!drag || ev.pointerId !== drag.id) return;
      const dx = ev.clientX - drag.x;
      const dy = ev.clientY - drag.y;
      if (!drag.mode) {
        if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) {
          drag.mode = "slide";
          tile.setPointerCapture(ev.pointerId);
          tile.classList.add("sliding");
        } else if (Math.abs(dy) > 10) {
          drag.mode = "scroll";
          tile.classList.remove("pressed");
        }
      }
      if (drag.mode === "slide") {
        const next = clamp(Math.round(drag.start + (dx / drag.width) * 110), 1, 100);
        if (next !== preview) { preview = next; paint(); sendLive(next); }
      }
    });
    const end = (ev) => {
      if (!drag || ev.pointerId !== drag.id) return;
      const { mode } = drag;
      drag = null;
      tile.classList.remove("pressed", "sliding");
      if (mode === "slide" && preview != null) {
        const pct = preview;
        preview = null;
        sendLive.cancel();
        haptic(6);
        if (pct !== sent) setBrightness(cfg.id, pct);
        sent = null;
      } else if (!mode && ev.type === "pointerup") {
        toggle(cfg.id);
      }
      preview = null;
      paint();
    };
    tile.addEventListener("pointerup", end);
    tile.addEventListener("pointercancel", end);
    tile.addEventListener("keydown", (ev) => {
      const e = get(cfg.id);
      if (unavailable(e)) return;
      if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); toggle(cfg.id); }
      if (ev.key === "ArrowRight" || ev.key === "ArrowLeft") {
        ev.preventDefault();
        const base = isOn(e) ? brightnessPct(e) : 0;
        setBrightness(cfg.id, clamp(base + (ev.key === "ArrowRight" ? 10 : -10), 1, 100));
      }
    });

    function paint() {
      const e = get(cfg.id);
      const un = unavailable(e);
      const on = isOn(e) || preview != null;
      const pct = preview ?? (isOn(e) ? brightnessPct(e) : 0);
      const [r, g, b] = lightRgb(e);
      tile.classList.toggle("on", on);
      tile.classList.toggle("off", !on);
      tile.classList.toggle("unavailable", un);
      tile.style.setProperty("--glow", `${r}, ${g}, ${b}`);
      tile.style.setProperty("--level", `${on ? pct : 0}%`);
      tile.setAttribute("aria-pressed", String(on));
      more.hidden = un;
      setText(meta, un ? "Unavailable" : on ? `${pct}%` : "Off");
    }
    bind(paint, set);
    return tile;
  }

  /* ---------------- Light sheet ---------------- */

  function openLightSheet(cfg) {
    openSheet({
      title: cfg.name,
      subtitle: "",
      build(content, close, api) {
        const set = sheetUpdaters;
        const onSwitch = switchEl("big");
        const powerRow = h("button", { class: "sheet-power", type: "button", onclick: () => toggle(cfg.id) }, h("span", { class: "sheet-power-label" }), onSwitch);

        // Big brightness bar.
        const barFill = h("div", { class: "bar-fill" });
        const barLabel = h("div", { class: "bar-label" });
        const bar = h("div", { class: "bar", role: "slider", tabindex: "0", "aria-label": "Brightness", "aria-valuemin": "1", "aria-valuemax": "100" },
          barFill, h("div", { class: "bar-content" }, ic("sun"), barLabel));
        let barPreview = null;
        let barSent = null;
        const barLive = throttle((v) => { barSent = v; setBrightness(cfg.id, v); }, 180);
        const fromEvent = (ev) => {
          const rect = bar.getBoundingClientRect();
          return clamp(Math.round(((ev.clientX - rect.left) / rect.width) * 100), 1, 100);
        };
        const slideTo = (ev) => {
          const v = fromEvent(ev);
          if (v === barPreview) return;
          barPreview = v;
          paintBar();
          barLive(v);
        };
        bar.addEventListener("pointerdown", (ev) => { bar.setPointerCapture(ev.pointerId); barPreview = null; slideTo(ev); });
        bar.addEventListener("pointermove", (ev) => { if (barPreview == null) return; slideTo(ev); });
        const commit = () => {
          if (barPreview == null) return;
          const v = barPreview;
          barPreview = null;
          barLive.cancel();
          haptic(6);
          if (v !== barSent) setBrightness(cfg.id, v);
          barSent = null;
        };
        bar.addEventListener("pointerup", commit);
        bar.addEventListener("pointercancel", commit);
        bar.addEventListener("keydown", (ev) => {
          if (ev.key !== "ArrowRight" && ev.key !== "ArrowLeft") return;
          ev.preventDefault();
          const e = get(cfg.id);
          setBrightness(cfg.id, clamp((isOn(e) ? brightnessPct(e) : 0) + (ev.key === "ArrowRight" ? 5 : -5), 1, 100));
        });

        // Warmth.
        const kLive = throttle((v) => setKelvin(cfg.id, v), 250);
        const kLabel = h("span", { class: "field-value" });
        const kRange = range({ min: 2000, max: 6500, step: 100, cls: "kelvin", label: "Colour temperature",
          onInput: (v) => { setText(kLabel, `${v}K`); kLive(v); }, onChange: (v) => { kLive.cancel(); setKelvin(cfg.id, v); } });
        const presets = h("div", { class: "presets" }, WHITE_PRESETS.map((p) => {
          const [r, g, b] = kelvinToRgb(p.k);
          return h("button", { class: "chip", type: "button", onclick: () => setKelvin(cfg.id, p.k) },
            h("span", { class: "dot", style: `background:rgb(${r},${g},${b})` }), p.label);
        }));
        const warmth = h("section", { class: "field" },
          h("div", { class: "field-head" }, h("span", { class: "field-label", text: "Warmth" }), kLabel),
          kRange.el, presets);

        // Colour.
        const swatches = SWATCHES.map((rgb) => h("button", {
          class: "swatch", type: "button", "aria-label": `Colour ${rgb.join(", ")}`,
          style: `--c:${rgb.join(",")}`, onclick: () => { haptic(); setColor(cfg.id, rgb); },
        }));
        const colour = h("section", { class: "field" },
          h("div", { class: "field-head" }, h("span", { class: "field-label", text: "Colour" })),
          h("div", { class: "swatches" }, swatches));

        // Group members.
        let members = null;
        if (cfg.members === "fanLights") {
          members = h("section", { class: "field" },
            h("div", { class: "field-head" }, h("span", { class: "field-label", text: "Bulbs" })),
            h("div", { class: "tile-grid two" }, FAN_LIGHTS.map((m) => lightTile(m, set))));
        }

        const controls = h("div", { class: "light-controls" }, bar, warmth, colour);
        content.append(powerRow, controls);
        if (members) content.append(members);

        function paintBar() {
          const e = get(cfg.id);
          const pct = barPreview ?? (isOn(e) ? brightnessPct(e) : 0);
          barFill.style.width = `${pct}%`;
          bar.setAttribute("aria-valuenow", String(pct));
          setText(barLabel, isOn(e) || barPreview != null ? `${pct}%` : "Off");
        }
        bind(() => {
          const e = get(cfg.id);
          const un = unavailable(e);
          const on = isOn(e);
          const [r, g, b] = lightRgb(e);
          const caps = lightCaps(e);
          content.closest(".sheet")?.style.setProperty("--accent", on ? `rgb(${r}, ${g}, ${b})` : "");
          content.closest(".sheet")?.style.setProperty("--glow", `${r}, ${g}, ${b}`);
          api.setSubtitle(un ? "Unavailable" : on ? `On · ${brightnessPct(e)}%` : "Off");
          setText(powerRow.querySelector(".sheet-power-label"), on ? "Turn off" : "Turn on");
          powerRow.disabled = un;
          onSwitch.classList.toggle("on", on);
          controls.classList.toggle("disabled", un);
          warmth.hidden = !caps.temp;
          colour.hidden = !caps.color;
          const k = kelvin(e);
          kRange.set(k);
          if (!kRange.el.matches(":active")) setText(kLabel, `${k}K`);
          const rgb = e?.attributes?.rgb_color;
          const colourMode = e?.attributes?.color_mode && e.attributes.color_mode !== "color_temp";
          swatches.forEach((s, i) => s.classList.toggle("active", on && colourMode && Array.isArray(rgb) && SWATCHES[i].every((v, j) => Math.abs(v - rgb[j]) < 6)));
          paintBar();
        }, set);
      },
    });
  }

  /* ---------------- Sections ---------------- */

  function card(cls, ...kids) { return h("section", { class: `card ${cls}` }, ...kids); }
  function cardHead(title, icon, extra) {
    return h("header", { class: "card-head" }, h("h2", null, icon ? ic(icon) : null, title), extra || null);
  }

  // Header
  function buildHeader() {
    const menu = h("button", { class: "icon-btn menu-btn", type: "button", "aria-label": "Open sidebar",
      onclick: () => host.dispatchEvent(new Event("hass-toggle-menu", { bubbles: true, composed: true })) }, ic("menu"));
    const date = h("div", { class: "date" });
    const greet = h("h1", { class: "greeting" });
    const summary = h("p", { class: "summary" });
    const time = h("span", { class: "clock-time" });
    const ampm = h("span", { class: "clock-ampm" });
    const clock = h("button", { class: "clock", type: "button", "aria-label": "Show or hide the sidebar",
      onclick: () => confirm("Toggle the sidebar?", "This shows or hides the Home Assistant sidebar on this device.", "Toggle",
        () => window.location.assign("/local/toggle-sidebar.html?return=/bedroom")) }, time, ampm);

    function tick() {
      const now = new Date();
      const hr = now.getHours();
      const part = hr < 5 ? "Good night" : hr < 12 ? "Good morning" : hr < 17 ? "Good afternoon" : hr < 22 ? "Good evening" : "Good night";
      setText(greet, `${part}, ${OWNER}`);
      setText(date, now.toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" }));
      const parts = new Intl.DateTimeFormat([], { hour: "numeric", minute: "2-digit" }).formatToParts(now);
      setText(time, parts.filter((p) => p.type !== "dayPeriod").map((p) => p.value).join("").trim());
      setText(ampm, parts.find((p) => p.type === "dayPeriod")?.value || "");
      host.dataset.daypart = hr < 6 || hr >= 21 ? "night" : hr < 10 ? "morning" : hr < 18 ? "day" : "evening";
    }
    tick();

    bind(() => {
      const lightsOn = [...LIGHTS.slice(1), ...FAN_LIGHTS].filter((l) => isOn(get(l.id))).length;
      const fan = get(FAN.id);
      const bits = [];
      bits.push(lightsOn ? `${lightsOn} light${lightsOn === 1 ? "" : "s"} on` : "Lights off");
      if (isOn(fan)) bits.push(`fan on ${FAN.speeds[fanLevel(fan)]?.label.toLowerCase() || ""}`.trim());
      const cs = curtainSummary();
      if (cs.label !== "Unavailable") bits.push(`curtains ${cs.label.toLowerCase()}`);
      const w = wallyInfo();
      if (w.cleaning) bits.push("Wally is cleaning");
      setText(summary, bits.join(" · ").replace(/^./, (c) => c.toUpperCase()));
      // Warm the whole page a little as the room lights come on.
      const total = LIGHTS.length - 1;
      host.style.setProperty("--room-warmth", String(Math.min(1, lightsOn / total)));
    });

    const header = h("header", { class: "top" },
      h("div", { class: "top-row" }, menu, h("div", { class: "date-wrap" }, date), clock),
      greet, summary);
    return { header, tick };
  }

  function buildClimate() {
    const tempV = h("span", { class: "stat-value" });
    const humV = h("span", { class: "stat-value" });
    const presV = h("span", { class: "stat-value" });
    const presIcon = ic("bed");
    const presence = h("div", { class: "stat presence" }, h("span", { class: "stat-icon" }, presIcon, h("i", { class: "pulse" })), h("div", null, presV, h("span", { class: "stat-label", text: "Presence" })));
    const el = h("div", { class: "stats" },
      h("div", { class: "stat temp" }, h("span", { class: "stat-icon" }, ic("thermometer")), h("div", null, tempV, h("span", { class: "stat-label", text: "Temperature" }))),
      h("div", { class: "stat hum" }, h("span", { class: "stat-icon" }, ic("droplets")), h("div", null, humV, h("span", { class: "stat-label", text: "Humidity" }))),
      presence,
    );
    bind(() => {
      const t = num(CLIMATE.temp);
      const unit = get(CLIMATE.temp)?.attributes?.unit_of_measurement || "°";
      setText(tempV, t == null ? "—" : `${Math.round(t)}${unit.startsWith("°") ? unit : ` ${unit}`}`);
      const hm = num(CLIMATE.humidity);
      setText(humV, hm == null ? "—" : `${Math.round(hm)}%`);
      const p = get(CLIMATE.presence);
      const occupied = isOn(p);
      setText(presV, unavailable(p) ? "—" : occupied ? "Occupied" : "Empty");
      presence.classList.toggle("on", occupied);
    });
    return el;
  }

  function buildLights() {
    const grid = h("div", { class: "tile-grid lights" }, LIGHTS.map((cfg) => lightTile(cfg)));
    const allOff = h("button", { class: "pill-btn", type: "button", onclick: () => {
      if (!isOn(get("light.all_lights"))) return;
      toggle("light.all_lights");
    } }, ic("power"), h("span", { text: "All off" }));
    bind(() => { allOff.disabled = !isOn(get("light.all_lights")); });
    return card("lights-card", cardHead("Lights", "lightbulb", allOff), grid, h("p", { class: "hint", text: "Tap to switch · slide sideways to dim" }));
  }

  function buildFan() {
    const blades = ic("fan", "fan-blades");
    const state = h("div", { class: "big-state" });
    const sw = switchEl("teal");
    const head = h("button", { class: "device-head", type: "button", onclick: () => toggle(FAN.id) },
      h("span", { class: "device-icon teal" }, blades),
      h("span", { class: "device-text" }, h("span", { class: "device-name", text: "Ceiling Fan" }), state),
      sw);
    const seg = segmented(FAN.speeds.map((s) => ({ label: s.label, value: s.level })), { onPick: setFan, cls: "teal" });
    const el = card("fan-card", cardHead("Airflow", "wind"), head, seg.el);
    bind(() => {
      const e = get(FAN.id);
      const un = unavailable(e);
      const level = fanLevel(e);
      el.classList.toggle("on", level > 0);
      el.classList.toggle("unavailable", un);
      el.dataset.level = String(level);
      sw.classList.toggle("on", level > 0);
      head.disabled = un;
      setText(state, un ? "Unavailable" : level ? `${FAN.speeds[level].label === "Med" ? "Medium" : FAN.speeds[level].label} · ${Math.round(e.attributes?.percentage ?? 0)}%` : "Off");
      seg.set(un ? -1 : level);
    });
    return el;
  }

  function buildCurtains() {
    const state = h("div", { class: "big-state" });
    const leftPanel = h("span", { class: "drape left" });
    const rightPanel = h("span", { class: "drape right" });
    const leftLabel = h("span");
    const rightLabel = h("span");
    const visual = h("div", { class: "window-visual", "aria-hidden": "true" },
      h("span", { class: "window-sky" }, h("i", { class: "sun-moon" })), h("span", { class: "rod" }), leftPanel, rightPanel);
    const openBtn = h("button", { class: "btn soft", type: "button", onclick: () => curtains(true) }, ic("arrow-up-from-line"), "Open");
    const closeBtn = h("button", { class: "btn soft", type: "button", onclick: () => curtains(false) }, ic("arrow-down-to-line"), "Close");
    const el = card("curtains-card",
      cardHead("Curtains", "blinds"),
      h("div", { class: "curtain-body" }, visual, h("div", { class: "curtain-info" }, state,
        h("div", { class: "curtain-sides" }, h("span", null, "L ", leftLabel), h("span", null, "R ", rightLabel)))),
      h("div", { class: "btn-row two" }, openBtn, closeBtn),
      h("p", { class: "hint", text: "Uses the silent open and close scripts" }));
    bind(() => {
      const cs = curtainSummary();
      setText(state, cs.label);
      const pos = (id) => {
        const e = get(id);
        if (unavailable(e)) return 0.5;
        if (e.attributes?.current_position != null) return 1 - e.attributes.current_position / 100;
        return e.state === "closed" || e.state === "closing" ? 1 : 0;
      };
      leftPanel.style.setProperty("--cover", String(pos(CURTAINS[0].id)));
      rightPanel.style.setProperty("--cover", String(pos(CURTAINS[1].id)));
      setText(leftLabel, coverLabel(CURTAINS[0].id));
      setText(rightLabel, coverLabel(CURTAINS[1].id));
      openBtn.classList.toggle("active", cs.open && !cs.closed);
      closeBtn.classList.toggle("active", cs.closed);
      el.classList.toggle("moving", cs.moving);
    });
    return el;
  }

  function wallyArt() {
    const wrap = document.createElement("div");
    wrap.className = "wally-art";
    wrap.innerHTML = `
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <defs>
          <radialGradient id="wb" cx="40%" cy="35%" r="75%">
            <stop offset="0" stop-color="#ffffff"/><stop offset=".7" stop-color="#e3e8f0"/><stop offset="1" stop-color="#b9c1ce"/>
          </radialGradient>
          <radialGradient id="wt" cx="40%" cy="35%" r="80%">
            <stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#cfd6e1"/>
          </radialGradient>
        </defs>
        <circle class="w-ring" cx="60" cy="60" r="56"/>
        <g class="w-brush" transform="translate(30 33)">
          <g class="w-brush-spin"><path d="M0-10V0M0 0L8.5 5M0 0L-8.5 5" /></g>
        </g>
        <circle cx="60" cy="62" r="44" fill="rgba(0,0,0,.35)"/>
        <circle cx="60" cy="60" r="44" fill="url(#wb)"/>
        <path d="M24 46a40 40 0 0 1 72 0" fill="none" stroke="#9aa4b4" stroke-width="3" stroke-linecap="round" opacity=".55"/>
        <circle cx="60" cy="60" r="40" fill="none" stroke="#c4cbd6" stroke-width="1"/>
        <g class="w-lidar"><circle cx="60" cy="56" r="12" fill="url(#wt)" stroke="#aab3c1" stroke-width="1.2"/><rect x="57.5" y="44.5" width="5" height="4" rx="1.5" fill="#2b3240"/></g>
        <circle class="w-led" cx="60" cy="86" r="2.6"/>
      </svg>`;
    return wrap;
  }

  function buildWally() {
    const art = wallyArt();
    const statusDot = h("i", { class: "status-dot" });
    const status = h("span");
    const room = h("span", { class: "wally-room" });
    const battPct = h("span", { class: "batt-pct" });
    const battFill = h("span", { class: "batt-fill" });
    const battIcon = ic("battery");
    const batt = h("div", { class: "batt" }, battIcon, h("span", { class: "batt-bar" }, battFill), battPct);
    const errorBanner = h("div", { class: "banner danger", hidden: true }, ic("triangle-alert"), h("span"));

    const primaryIcon = ic("play");
    const primaryLabel = h("span", { text: "Start" });
    const primary = h("button", { class: "btn primary violet big", type: "button" }, primaryIcon, primaryLabel);
    primary.addEventListener("click", () => {
      const w = wallyInfo();
      vacuum(w.state === "cleaning" || w.state === "returning" ? "pause" : "start");
    });
    const action = (iconName, label, fn) => h("button", { class: "action", type: "button", onclick: fn }, h("span", { class: "action-icon" }, ic(iconName)), h("span", { text: label }));
    const actions = h("div", { class: "actions" },
      action("house", "Dock", () => vacuum("return_to_base")),
      action("focus", "Spot", () => vacuum("clean_spot")),
      action("radar", "Locate", () => vacuum("locate")),
      action("trash-2", "Empty bin", emptyDustbin),
    );

    const suction = segmented(SUCTION.map((s) => ({ label: titleCase(s), value: s })), { onPick: setSuction, cls: "violet small" });

    const statArea = h("strong");
    const statTime = h("strong");
    const statLast = h("strong");
    const stats = h("div", { class: "mini-stats" },
      h("div", null, h("span", { text: "Area" }), statArea),
      h("div", null, h("span", { text: "Time" }), statTime),
      h("div", null, h("span", { text: "Last clean" }), statLast));

    const waterChip = h("span", { class: "tag" });
    const mopChip = h("span", { class: "tag" });

    const settings = h("button", { class: "icon-btn", type: "button", "aria-label": "Wally settings", onclick: openWallySheet }, ic("settings-2"));

    const el = card("wally-card",
      h("div", { class: "wally-hero" },
        art,
        h("div", { class: "wally-id" },
          h("div", { class: "wally-name-row" }, h("h2", { class: "wally-name", text: "Wally" }), settings),
          h("div", { class: "wally-status" }, statusDot, status),
          room,
          batt)),
      errorBanner,
      h("div", { class: "wally-main" }, primary, actions),
      h("div", { class: "field" }, h("div", { class: "field-head" }, h("span", { class: "field-label", text: "Suction" })), suction.el),
      stats,
      h("div", { class: "tags" }, waterChip, mopChip),
    );

    bind(() => {
      const w = wallyInfo();
      el.classList.toggle("cleaning", w.cleaning);
      el.classList.toggle("charging", w.charging && !w.cleaning);
      el.classList.toggle("error", w.hasError);
      el.classList.toggle("unavailable", w.un);
      setText(status, w.label);
      setText(room, w.room);
      const b = w.battery;
      setText(battPct, b == null ? "—" : `${Math.round(b)}%`);
      battFill.style.width = `${b == null ? 0 : clamp(b, 0, 100)}%`;
      batt.classList.toggle("low", b != null && b < 20);
      batt.classList.toggle("mid", b != null && b >= 20 && b < 45);
      setIcon(battIcon, w.charging ? "battery-charging" : b != null && b < 20 ? "battery-low" : "battery");
      errorBanner.hidden = !w.hasError;
      setText(errorBanner.lastChild, titleCase(w.error));
      const pausing = w.state === "cleaning" || w.state === "returning";
      setIcon(primaryIcon, pausing ? "pause" : "play");
      setText(primaryLabel, pausing ? "Pause" : w.state === "paused" ? "Resume" : "Start cleaning");
      primary.disabled = w.un;
      actions.querySelectorAll("button").forEach((btn) => { btn.disabled = w.un; });
      suction.set(w.fanSpeed);
      const area = num(WALLY.area);
      const time = num(WALLY.time);
      setText(statArea, area == null ? "—" : `${Math.round(area * 10) / 10} m²`);
      setText(statTime, time == null ? "—" : `${Math.round(time)} min`);
      setText(statLast, dateLabel(WALLY.lastClean));
      const shortage = isOn(get(WALLY.shortage));
      const water = isOn(get(WALLY.water));
      const mop = isOn(get(WALLY.mop));
      setText(waterChip, shortage ? "Water low" : water ? "Water tank in" : "No water tank");
      waterChip.className = `tag ${shortage ? "warn" : water ? "ok" : ""}`;
      setText(mopChip, mop ? "Mop attached" : "No mop");
      mopChip.className = `tag ${mop ? "ok" : ""}`;
    });
    return el;
  }

  function openWallySheet() {
    openSheet({
      title: "Wally settings",
      subtitle: "Mopping, volume, quiet hours and upkeep",
      accent: "var(--violet)",
      build(content) {
        const set = sheetUpdaters;
        WALLY.selects.forEach((cfg) => {
          const row = h("div", { class: "chip-row wrap" });
          let signature = "";
          content.appendChild(h("section", { class: "field" },
            h("div", { class: "field-head" }, h("span", { class: "field-label", text: cfg.label })), row));
          bind(() => {
            const e = get(cfg.id);
            const options = e?.attributes?.options || (e && !unavailable(e) ? [e.state] : []);
            const sig = options.join("|");
            if (sig !== signature) {
              signature = sig;
              row.replaceChildren(...(options.length
                ? options.map((opt) => {
                  const chip = h("button", { class: "chip", type: "button", text: titleCase(opt), onclick: () => selectOption(cfg.id, opt) });
                  chip.dataset.opt = opt;
                  return chip;
                })
                : [h("span", { class: "chip muted", text: "Unavailable" })]));
            }
            row.querySelectorAll("[data-opt]").forEach((c) => c.classList.toggle("active", e?.state === c.dataset.opt));
          }, set);
        });

        const volLabel = h("span", { class: "field-value" });
        const vol = range({ min: 0, max: 100, step: 1, cls: "violet", label: "Wally volume",
          onInput: (v) => setText(volLabel, `${v}%`), onChange: (v) => setNumber(WALLY.volume, v) });
        content.appendChild(h("section", { class: "field" },
          h("div", { class: "field-head" }, h("span", { class: "field-label", text: "Voice volume" }), volLabel), vol.el));
        bind(() => { const v = num(WALLY.volume) ?? 65; vol.set(v); setText(volLabel, `${Math.round(v)}%`); }, set);

        const dndSwitch = switchEl("violet");
        const dndWhen = h("span", { class: "row-sub" });
        const dndState = h("span", { class: "row-title" });
        content.appendChild(h("section", { class: "field" },
          h("div", { class: "field-head" }, h("span", { class: "field-label", text: "Do not disturb" })),
          h("button", { class: "row-btn", type: "button", onclick: () => toggle(WALLY.dnd) },
            h("span", { class: "row-icon" }, ic("moon")), h("span", { class: "row-text" }, dndState, dndWhen), dndSwitch)));
        bind(() => {
          const dnd = get(WALLY.dnd);
          dndSwitch.classList.toggle("on", isOn(dnd));
          setText(dndState, unavailable(dnd) ? "Unavailable" : isOn(dnd) ? "On" : "Off");
          setText(dndWhen, `${val(WALLY.dndBegin, "22:00").slice(0, 5)} → ${val(WALLY.dndEnd, "08:00").slice(0, 5)}`);
        }, set);

        const maint = h("div", { class: "maint" });
        content.appendChild(h("section", { class: "field" },
          h("div", { class: "field-head" }, h("span", { class: "field-label", text: "Upkeep" })), maint));
        WALLY.maintenance.forEach((m) => {
          const value = h("strong");
          const fill = h("span");
          const row = h("div", { class: "maint-row" }, h("span", { class: "maint-name", text: m.label }), h("span", { class: "maint-bar" }, fill), value);
          maint.appendChild(row);
          bind(() => {
            const n = num(m.id);
            setText(value, n == null ? "—" : `${Math.round(n)}h`);
            const ratio = n == null ? 0 : clamp(n / m.life, 0, 1);
            fill.style.width = `${ratio * 100}%`;
            row.classList.toggle("low", n != null && ratio < 0.15);
          }, set);
        });
      },
    });
  }

  function buildPower() {
    const grid = h("div", { class: "tile-grid power" }, PLUGS.map((cfg) => {
      const sw = switchEl("blue");
      const meta = h("div", { class: "tile-meta" });
      const tile = h("button", { class: "tile plug-tile", type: "button", onclick: () => togglePlug(cfg) },
        h("div", { class: "tile-top" }, h("div", { class: "tile-icon" }, ic(cfg.icon)), sw),
        h("div", { class: "tile-text" }, h("div", { class: "tile-name", text: cfg.name }), meta));
      bind(() => {
        const e = get(cfg.id);
        const un = unavailable(e);
        const on = isOn(e);
        tile.classList.toggle("on", on);
        tile.classList.toggle("unavailable", un);
        tile.disabled = un;
        tile.setAttribute("aria-pressed", String(on));
        sw.classList.toggle("on", on);
        sw.hidden = un;
        const w = e?.attributes?.current_power_w ?? e?.attributes?.power;
        setText(meta, un ? "Unavailable" : on ? (w != null ? `On · ${Math.round(w)} W` : "On") : "Off");
      });
      return tile;
    }));
    const count = h("span", { class: "count" });
    bind(() => {
      const n = PLUGS.filter((p) => isOn(get(p.id))).length;
      setText(count, `${n} of ${PLUGS.length} on`);
    });
    return card("power-card", cardHead("Power", "plug", count), grid);
  }

  function buildComputer() {
    const state = h("div", { class: "big-state" });
    const el = card("pc-card",
      cardHead("Computer", "monitor"),
      h("div", { class: "pc-row" },
        h("span", { class: "device-icon blue" }, ic("monitor")),
        h("span", { class: "device-text" }, h("span", { class: "device-name", text: "Desktop" }), state)),
      h("div", { class: "btn-row two" },
        h("button", { class: "btn soft", type: "button", onclick: wakePc }, ic("power"), "Wake"),
        h("button", { class: "btn soft danger", type: "button", onclick: shutdownPc }, ic("power-off"), "Shut down")));
    bind(() => {
      const plug = get(PC.plug);
      setText(state, unavailable(plug) ? "Wake or shut down" : isOn(plug) ? "Power plug on" : "Power plug off");
    });
    return el;
  }

  function buildMedia() {
    const art = h("div", { class: "art" }, ic("music-2"));
    const title = h("div", { class: "media-title" });
    const artist = h("div", { class: "media-artist" });
    const stateTag = h("span", { class: "tag" });
    const playIcon = ic("play");
    const play = h("button", { class: "round-btn main", type: "button", "aria-label": "Play or pause", onclick: () => mediaCommand("media_play_pause") }, playIcon);
    const prev = h("button", { class: "round-btn", type: "button", "aria-label": "Previous", onclick: () => mediaCommand("media_previous_track") }, ic("skip-back"));
    const next = h("button", { class: "round-btn", type: "button", "aria-label": "Next", onclick: () => mediaCommand("media_next_track") }, ic("skip-forward"));
    const muteIcon = ic("volume-2");
    const mute = h("button", { class: "icon-btn", type: "button", "aria-label": "Mute", onclick: () => mediaCommand("volume_mute", { is_volume_muted: !get(MEDIA.id)?.attributes?.is_volume_muted }) }, muteIcon);
    const volLabel = h("span", { class: "vol-label" });
    const volLive = throttle(setVolume, 250);
    const vol = range({ min: 0, max: 1, step: 0.01, cls: "rose", label: "Volume",
      onInput: (v) => { setText(volLabel, `${Math.round(v * 100)}`); volLive(v); }, onChange: (v) => { volLive.cancel(); setVolume(v); } });

    const input = h("input", { type: "text", maxlength: "240", placeholder: `Announce on ${MEDIA.name}…`, "aria-label": "Announcement", enterkeyhint: "send" });
    const send = h("button", { class: "send-btn", type: "button", "aria-label": "Send announcement" }, ic("send-horizontal"));
    const sendIt = async () => {
      const message = input.value.trim();
      if (!message) { toast("Type a message first", "error"); input.focus(); return; }
      send.disabled = true;
      if (await announce(message)) { input.value = ""; toast("Announcement sent", "ok"); }
      send.disabled = false;
    };
    send.addEventListener("click", sendIt);
    input.addEventListener("keydown", (ev) => { if (ev.key === "Enter") sendIt(); });

    const el = card("media-card",
      cardHead(MEDIA.name, "speaker", stateTag),
      h("div", { class: "now" }, art, h("div", { class: "now-text" }, title, artist)),
      h("div", { class: "transport" }, prev, play, next),
      h("div", { class: "volume" }, mute, vol.el, volLabel),
      h("div", { class: "announce" }, ic("megaphone"), input, send));

    let lastPic = null;
    bind(() => {
      const e = get(MEDIA.id);
      const un = unavailable(e);
      const a = e?.attributes || {};
      const playing = e?.state === "playing";
      el.classList.toggle("playing", playing);
      el.classList.toggle("unavailable", un);
      setText(stateTag, un ? "Offline" : titleCase(e.state));
      stateTag.className = `tag ${playing ? "ok" : ""}`;
      setText(title, a.media_title || (playing ? "Playing" : "Nothing playing"));
      setText(artist, a.media_artist || a.app_name || a.source || (un ? "Unavailable" : "Ready when you are"));
      setIcon(playIcon, playing ? "pause" : "play");
      [play, prev, next, mute].forEach((b) => { b.disabled = un; });
      const muted = !!a.is_volume_muted;
      setIcon(muteIcon, muted ? "volume-x" : "volume-2");
      mute.classList.toggle("active", muted);
      const v = a.volume_level ?? 0;
      vol.set(v);
      vol.el.disabled = un;
      if (!vol.el.matches(":active")) setText(volLabel, `${Math.round(v * 100)}`);
      const pic = a.entity_picture || null;
      if (pic !== lastPic) {
        lastPic = pic;
        art.style.backgroundImage = pic ? `url("${hass?.hassUrl ? hass.hassUrl(pic) : pic}")` : "";
        art.classList.toggle("has-pic", !!pic);
      }
    });
    return el;
  }

  function buildSensors() {
    const summary = h("span", { class: "tag" });
    const list = h("div", { class: "rows" }, SECURITY.map((cfg) => {
      const value = h("span", { class: "row-value" });
      const row = h("div", { class: "row" }, h("span", { class: "row-icon" }, ic(cfg.icon)), h("span", { class: "row-title", text: cfg.name }), value);
      bind(() => {
        const e = get(cfg.id);
        const un = unavailable(e);
        const active = isOn(e);
        row.classList.toggle("alert", active && cfg.kind === "opening");
        row.classList.toggle("active", active && cfg.kind === "motion");
        row.classList.toggle("unavailable", un);
        setText(value, un ? "—" : active ? (cfg.kind === "motion" ? "Motion" : "Open") : (cfg.kind === "motion" ? "Clear" : "Closed"));
      });
      return row;
    }));
    const el = card("sensors-card", cardHead("Sensors", "shield-check", summary), list);
    bind(() => {
      const open = SECURITY.filter((s) => s.kind === "opening" && isOn(get(s.id))).length;
      const motion = SECURITY.some((s) => s.kind === "motion" && isOn(get(s.id)));
      setText(summary, open ? `${open} window${open > 1 ? "s" : ""} open` : motion ? "Motion now" : "All quiet");
      summary.className = `tag ${open ? "warn" : motion ? "info" : "ok"}`;
    });
    return el;
  }

  function buildModes() {
    const rows = h("div", { class: "rows" }, MODES.map((cfg) => {
      const sw = switchEl("amber");
      const sub = h("span", { class: "row-sub" });
      const btn = h("button", { class: "row-btn", type: "button", onclick: () => toggle(cfg.id) },
        h("span", { class: "row-icon" }, ic(cfg.icon)), h("span", { class: "row-text" }, h("span", { class: "row-title", text: cfg.name }), sub), sw);
      bind(() => {
        const e = get(cfg.id);
        const un = unavailable(e);
        btn.disabled = un;
        btn.classList.toggle("on", isOn(e));
        sw.classList.toggle("on", isOn(e));
        setText(sub, un ? "Unavailable" : cfg.hint);
      });
      return btn;
    }));
    return card("modes-card", cardHead("Modes", "sliders-horizontal"), rows);
  }

  /* ---------------- Assemble ---------------- */

  const { header, tick } = buildHeader();
  const lights = buildLights();
  const fan = buildFan();
  const curtainsCard = buildCurtains();
  const wally = buildWally();
  const power = buildPower();
  const computer = buildComputer();
  const media = buildMedia();
  const sensors = buildSensors();
  const modes = buildModes();

  const footer = h("footer", { class: "foot" },
    h("a", { href: "/bedroom-classic", text: "Classic view" }), h("span", { text: `v${VERSION}` }));

  const app = h("div", { class: "app" },
    h("div", { class: "ambient", "aria-hidden": "true" }),
    h("div", { class: "shell" },
      header,
      buildClimate(),
      h("main", { class: "layout" },
        h("div", { class: "col main-col" },
          lights,
          h("div", { class: "pair" }, fan, curtainsCard),
          power,
          h("div", { class: "pair" }, sensors, h("div", { class: "stack" }, modes, computer))),
        h("div", { class: "col side-col" }, wally, media)),
      footer),
    sheetLayer,
    toastBox);
  root.appendChild(app);

  function mountIcons() { root.querySelectorAll(".ic").forEach(paintIcon); }

  let clockTimer = setInterval(tick, 10000);
  const onVisible = () => { if (!document.hidden) { tick(); schedule(); } };
  document.addEventListener("visibilitychange", onVisible);

  return {
    setHass(next) {
      const previous = hass;
      hass = next;
      rememberBrightness(next.states);
      const changed = !previous ? [...ALL_ENTITIES] : [...ALL_ENTITIES].filter((id) => previous.states?.[id] !== next.states?.[id]);
      // Only drop a prediction once Home Assistant confirms it.
      changed.forEach((id) => { if (optimisticMatches(id, next.states?.[id])) clearOptimistic(id); });
      // A group switched off elsewhere means every member is going off.
      if (previous) {
        Object.keys(GROUP_MEMBERS).forEach((groupId) => {
          if (!changed.includes(groupId) || next.states?.[groupId]?.state !== "off") return;
          lightTargets(groupId).slice(1).forEach((memberId) => {
            const current = get(memberId);
            optimistic[memberId] = { ...(current || {}), state: "off", attributes: current?.attributes || {}, predictedAttributes: {} };
          });
        });
      }
      if (!previous || changed.length) schedule();
    },
    setNarrow(narrow) { host.toggleAttribute("narrow", !!narrow); },
    mountIcons,
    resume() { if (!clockTimer) clockTimer = setInterval(tick, 10000); tick(); schedule(); },
    destroy() {
      clearInterval(clockTimer); clockTimer = null;
      optimisticTimers.forEach((t) => clearTimeout(t));
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("visibilitychange", onVisible);
    },
  };
}

/* ------------------------------------------------------------------ */
/* Custom element                                                      */
/* ------------------------------------------------------------------ */

function ensureFont() {
  if (document.querySelector("link[data-bedroom-dashboard-font]")) return;
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = "https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap";
  link.dataset.bedroomDashboardFont = "true";
  document.head.appendChild(link);
}

// Start fetching the stylesheet the moment this module runs, before the
// panel element is even attached, so it is usually cached by first paint.
const STYLESHEET = asset("bedroom-dashboard.css");
if (!document.querySelector(`link[rel="preload"][href="${STYLESHEET}"]`)) {
  const preload = document.createElement("link");
  preload.rel = "preload";
  preload.as = "style";
  preload.href = STYLESHEET;
  document.head.appendChild(preload);
}

class BedroomDashboard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._controller = null;
    this._hass = null;
    this._narrow = false;
    // Properties Home Assistant set before this element was upgraded would
    // shadow the setters below; re-apply them through the setters.
    for (const prop of ["hass", "narrow", "panel", "route"]) {
      if (Object.prototype.hasOwnProperty.call(this, prop)) {
        const value = this[prop];
        delete this[prop];
        this[prop] = value;
      }
    }
  }

  connectedCallback() {
    if (this._controller) { this._controller.resume(); return; }
    ensureFont();
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = STYLESHEET;
    link.addEventListener("load", () => this.setAttribute("ready", ""), { once: true });
    // Keep the page hidden until its stylesheet arrives: no unstyled flash.
    const guard = document.createElement("style");
    guard.textContent = ":host(:not([ready])) .app { visibility: hidden; }";
    this.shadowRoot.append(guard, link);
    this._controller = createDashboard(this, this.shadowRoot);
    this._controller.setNarrow(this._narrow);
    if (this._hass) this._controller.setHass(this._hass);
  }

  disconnectedCallback() { this._controller?.destroy(); this._controller = null; this.shadowRoot.replaceChildren(); }

  set hass(hass) { this._hass = hass; this._controller?.setHass(hass); }
  get hass() { return this._hass; }
  set narrow(narrow) { this._narrow = narrow; this._controller?.setNarrow(narrow); }
  get narrow() { return this._narrow; }
  set panel(panel) { this._panel = panel; }
  set route(route) { this._route = route; }
}

if (!customElements.get("bedroom-dashboard")) customElements.define("bedroom-dashboard", BedroomDashboard);
