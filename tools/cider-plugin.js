function setup() {
  // Cider 4's PluginKit menu adapter and desktop link handlers.
  const menu = window.__PLUGINSYS__?.Components?.MainMenu;
  if (!menu) return;
  const windows = window.chrome?.webview?.hostObjects?.windowControls;
  const electron = window.electronAPI;
  if (!windows && typeof electron?.sendWindowEvent !== "function") return;

  const url = new URL(
    "/plugins/io.github.sekkamoyou.zuicy/dashboard.html",
    `http://127.0.0.1:${window.location.port || "10767"}`,
  ).href;
  menu.addMenuItem({
    label: "Zuicy 대시보드 열기",
    onClick() {
      if (windows) return windows.OpenInBrowser(url);
      electron.sendWindowEvent("open-external", { url });
    },
  });
}
