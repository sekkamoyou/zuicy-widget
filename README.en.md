# zuicy

[한국어](README.md) | English

A Now Playing widget for OBS that shows what's playing in [Cider](https://cider.sh).

- Theme colors follow the album art
- Background: album art, artist photo, or solid color
- Supports Cider playback API v1 and v2
- Add it to OBS as a Browser source with no build step

## Setup

### 1. Cider

Enable RPC/API and WebSocket in **Settings → Connectivity**. If you use authentication, create an app token under **API Tokens**. The widget needs **Playback** access. The upcoming tracks list in the dashboard also needs **Queue** access.

### 2. Choose and install a ZIP

| Setup | ZIP | Install |
| --- | --- | --- |
| Cider 4 · v2 | `zuicy-widget-cider-<version>.zip` | Open the `cider://install-plugin` address from the release, approve the install in Cider, then enable Zuicy in **Settings → Extensions**. |
| Existing Cider · v1 | `zuicy-widget-<version>.zip` | Extract to a new folder. Select the new `index.html` in the OBS Browser source's **Local file** setting, then copy over your existing local configuration and `artist-images/`. |

[Get the ZIPs and Cider install address from the latest release](https://github.com/sekkamoyou/zuicy-widget/releases/latest)

For a manual install, extract the plugin ZIP to `plugins/io.github.sekkamoyou.zuicy` in the [Cider app data folder](https://taproom.cider.sh/faq?article=app-data-location). Put `plugin.yml` and `dashboard.html` directly in that folder. Keep old config files containing tokens out of the folder Cider serves.

### 3. Add the Cider 4 widget to OBS

1. Add a **Browser** source, leave **Local file** unchecked, and set the size to **460 × 120**.
2. Use `http://127.0.0.1:10767/plugins/io.github.sekkamoyou.zuicy/index.html` as the source URL. If you changed Cider's port, use the same port in the URL.
3. If you use authentication, append `?setup=1`, open **Interact** on the source, and save the Cider app token. Remove `?setup=1` after saving. To clear the token, save the form with the field blank.

The widget shows while something is playing. It hides 2 seconds after you pause and immediately if Cider disconnects.

### 4. Dashboard and updates

In Cider, choose **··· → Plugins → Zuicy 대시보드 열기** (Open Zuicy dashboard) to open the system default browser. You can also open `http://127.0.0.1:10767/plugins/io.github.sekkamoyou.zuicy/dashboard.html` directly. Enter the app token separately in the dashboard and OBS. Dashboard tokens and backups are stored per browser profile and address (host and port).

In the dashboard, choose **위젯 폴더 연결** (Connect widget folder), select the installation folder, and grant write access. Appearance changes then show up in OBS. If your browser doesn't support connecting a folder, use **설정 파일 다운로드** (Download config files) and place both files next to `index.html`.

- **Import from a previous folder** · Choose **이전 위젯 폴더에서 가져오기** to import appearance settings, artist photos, and aliases. The import skips tokens and supports JPG, PNG, WebP, GIF, AVIF, BMP, and ICO.
- **Restore after updating** · The Cider installer replaces the plugin folder. Check that the connected dashboard has saved an automatic backup before updating. After updating, open the same address in the same browser profile and choose **이전 설정 복원** (Restore previous settings). If your earlier version has no backup feature, copy the widget folder before updating and import from that copy afterward.

Import and restore overwrite matching settings and filenames. Clearing the site's data also clears the browser backup.

## Settings

Default `widget-config.js`:

```js
window.__zuicyConfig = { "bg": "art", "font": "" };
```

| Key | Default | |
|---|---|---|
| `bg` | `art` | `art` album art, `artist` artist photo, `accent` solid color |
| `font` | | Name of a font installed on the OBS PC |
| `debug` | `false` | Show diagnostics at the bottom of the widget. Use `debug=1` in the URL |

URL parameters for `bg` and `font` (for example, `index.html?bg=artist`) override the file settings. When opened from Cider's server, the pages use the current origin for the API. Existing local file or separately hosted setups can still read `host` and `token` settings.

`widget-config.json` is a JSON version of the same file. It's only read over http, when the JS file is missing.

## Artist photos

With `bg` set to `artist`, the widget looks in `artist-images/` in the widget folder first and falls back to a Deezer search.

Once you connect the widget folder, the dashboard lists the artists you've played. Expand a row to save a photo from Deezer or replace it with a file or URL. If the same artist shows up under another name (a localized spelling, for example), add it under **다른 이름에도 적용** (apply to other names).

<details>
<summary>Adding photos by hand</summary>

File name: the artist name in lowercase, accents dropped (é → e), symbols and spaces turned into `-`. `Daft Punk` → `artist-images/daft-punk.jpg`

Aliases go in `artist-images/index.js`. Over http, an `index.json` with the same content also works.

```js
window.__zuicyArtistImages = {
  "images": { "daft punk": "daft-punk.jpg" },
  "aliases": { "다프트 펑크": "daft punk" }
};
```

</details>

## Troubleshooting

- If the widget is missing, check that Cider is playing. Open the OBS source with `?setup=1` to check the app token and **Playback** permission. The dashboard shows connection status for the token entered there.
- Settings not applying: check that `widget-config.js` is next to `index.html`.
- Still stuck: add `"debug": true` to the config. The widget will show where it read its config from, where the artist photo came from, the API version, and the socket state.

## Known issues

- Fixed at 460 × 120

## Tested environments

- On macOS, tested the Cider 4.0.40 plugin installer, the v2 connection in OBS and the dashboard, and opening the dashboard in the system default browser from Cider's menu.
- Tested v1 fallback with a mock API. The Cider 4 plugin menu and OBS connection haven't been tested on Windows hardware.

## Development

To test without Cider, run the mock server:

```sh
cd tools && npm install && npm run mock   # localhost:10767
python3 -m http.server 8080               # in another terminal, from the project root
```

Open `http://localhost:8080/index.html?debug=1` and `http://localhost:8080/dashboard.html`. The mock serves the Cider v1 API and switches tracks every 8 seconds. To check OBS local file mode, also open `index.html` as a local file in your browser.

OBS and the dashboard read the CSS in `assets/css/` directly. After editing the SCSS, regenerate the CSS with these commands.

```sh
sass --no-source-map assets/sass/style.scss assets/css/style.css    # dashboard
sass --no-source-map assets/sass/widget.scss assets/css/widget.css  # widget
```

Build the standalone ZIP and the Cider plugin ZIP together. The command uses an example version.

```sh
python3 tools/package-release.py 0.1.2 --output ../zuicy-release
```

Both ZIPs start with default appearance settings. Move personal settings and artist photos separately on the destination machine.

## License

[MIT](LICENSE). Bundled third-party files keep their own licenses:

- socket.io client: MIT
- destyle.css: MIT
- Pretendard JP: SIL OFL 1.1 ([assets/fonts/LICENSE.txt](assets/fonts/LICENSE.txt))
