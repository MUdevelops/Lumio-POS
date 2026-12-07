// Business-type presets only toggle feature flags; the schema is identical for all of them.
const OFF = {
  barcode: false, variants: false, expiry: false, batches: false, loyalty: false, credit: false,
  tables: false, kitchen: false, services: false, appointments: false, prescriptions: false,
};

const PRESETS = {
  retail: {
    label: "Retail store",
    description: "Shops, groceries, general stores",
    flags: { ...OFF, barcode: true, variants: true, loyalty: true, credit: true },
  },
  restaurant: {
    label: "Restaurant / cafe",
    description: "Tables, kitchen tickets, quick service",
    flags: { ...OFF, tables: true, kitchen: true, credit: true },
  },
  pharmacy: {
    label: "Pharmacy",
    description: "Expiry dates, batches, prescriptions",
    flags: { ...OFF, barcode: true, expiry: true, batches: true, prescriptions: true, credit: true },
  },
  salon: {
    label: "Salon / services",
    description: "Services, appointments, loyalty",
    flags: { ...OFF, services: true, appointments: true, loyalty: true },
  },
};

function applyPreset(db, key) {
  const preset = PRESETS[key];
  if (!preset) throw new Error("Unknown preset: " + key);
  const stmt = db.prepare("INSERT INTO feature_flags (key, enabled) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET enabled = excluded.enabled");
  for (const [k, v] of Object.entries(preset.flags)) stmt.run(k, v ? 1 : 0);
}

module.exports = { PRESETS, applyPreset };
