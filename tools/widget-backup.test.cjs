const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { runInNewContext } = require("node:vm");
const assert = require("node:assert/strict");
const test = require("node:test");

const html = readFileSync(join(__dirname, "../dashboard.html"), "utf8");
const inlineScript = html.match(/<script>([\s\S]*?)<\/script>/)[1];
const backupFunctions = `
  globalThis.backup = { readWidgetFolder, nextWidgetBackup, availableWidgetBackup, restoreWidgetData };
  return;
`;

function dashboard(version, writes = []) {
  const document = {
    documentElement: { dataset: { zuicyVersion: version } },
    getElementById() {},
    querySelector() { return { addEventListener() {} }; },
  };
  const script = inlineScript.replace('      document.getElementById("connection-form")', backupFunctions
    + '      document.getElementById("connection-form")');
  const context = {
    document,
    location: { protocol: "http:", hostname: "127.0.0.1", pathname: "/plugins/zuicy/dashboard.html" },
    Blob,
    createImageBitmap: async () => ({ close() {} }),
    writes,
  };
  const instrumented = script.replace("  globalThis.backup =", `
    requireWidgetFolder = async () => {};
    activateFolderState = async () => {};
    ensureArtistDirectory = async () => ({ getFileHandle: name => name });
    writeFile = async (name, data) => writes.push([name, await data.text()]);
    writeArtistFiles = async manifest => writes.push(["artist manifest", manifest]);
    writeSettingsFiles = async config => writes.push(["design", config]);
    fileSettings = () => ({ bg: "art", font: "" });
    globalThis.backup =`);
  runInNewContext(instrumented, context);
  return context.backup;
}

function missing() {
  return new DOMException("Missing file", "NotFoundError");
}

function folder(files, images) {
  return {
    async getFileHandle(name) {
      if (!(name in files)) throw missing();
      return { getFile: async () => new Blob([files[name]]) };
    },
    async getDirectoryHandle() {
      if (!images) throw missing();
      return folder(images);
    },
    async *values() {
      for (const [name, content] of Object.entries(files)) {
        yield { kind: "file", name, getFile: async () => new Blob([content]) };
      }
    },
  };
}

const plain = value => JSON.parse(JSON.stringify(value));

test("imports design, aliases and raster files while skipping legacy connection data", async () => {
  const backup = dashboard("0.1.2");
  const data = await backup.readWidgetFolder(folder({
    "widget-config.js": 'window.__zuicyConfig = {"bg":"artist","font":"Test","token":"old-token","host":"old-host"};',
  }, {
    "initial.jpg": "test-image",
    "extra.webp": "unlisted-image",
    "index.js": 'window.__zuicyArtistImages = {"images":{"main":"initial.jpg","broken":"../secret"},"aliases":{"other":"main"}};',
    "notes.txt": "ignored",
  }), { importing: true });
  assert.deepEqual(plain(data.config), { bg: "artist", font: "Test" });
  assert.deepEqual(plain(data.manifest), { images: { main: "initial.jpg" }, aliases: { other: "main" } });
  assert.deepEqual(plain(data.files.map(file => file.name)), ["initial.jpg", "extra.webp"]);
  assert.equal(await data.files[0].data.text(), "test-image");
});

test("rejects an executable legacy settings file", async () => {
  const backup = dashboard("0.1.2");
  await assert.rejects(backup.readWidgetFolder(folder({
    "widget-config.js": 'window.__zuicyConfig = {}; throw new Error("must not execute");',
  })), /widget-config.json/);
});

test("preserves the earlier snapshot across upgrades and restores without connection data", async () => {
  const earlier = dashboard("0.1.2");
  const data = await earlier.readWidgetFolder(folder({
    "widget-config.json": '{"bg":"artist","font":"Old design","token":"old-token"}',
  }, {
    "main.jpg": "saved-image",
    "index.json": '{"images":{"main":"main.jpg"},"aliases":{"alias":"main"}}',
  }));
  const saved = earlier.nextWidgetBackup(undefined, data, { onConnect: true });
  const writes = [];
  const newer = dashboard("0.1.3", writes);
  const defaults = await newer.readWidgetFolder(folder({ "widget-config.json": '{"bg":"art","font":""}' }));
  const updated = newer.nextWidgetBackup(saved, defaults, { onConnect: true });
  const edited = newer.nextWidgetBackup(updated, { ...defaults, config: { bg: "accent" } });
  assert.equal(newer.availableWidgetBackup(edited), saved.current);
  await newer.restoreWidgetData(newer.availableWidgetBackup(edited).data);
  assert.deepEqual(plain(writes), [
    ["main.jpg", "saved-image"],
    ["artist manifest", { images: { main: "main.jpg" }, aliases: { alias: "main" } }],
    ["design", { bg: "artist", font: "Old design" }],
  ]);
  const restored = newer.nextWidgetBackup(edited, data, { restored: true });
  assert.equal(restored.previous, null);
  assert.equal(newer.availableWidgetBackup(restored).build, "0.1.3");
});
