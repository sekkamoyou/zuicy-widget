import argparse
import json
from pathlib import Path
import re
from tempfile import TemporaryDirectory
from zipfile import ZIP_DEFLATED, ZipFile


ROOT = Path(__file__).resolve().parents[1]
PLUGIN_ID = "io.github.sekkamoyou.zuicy"
PUBLIC_FILES = (
    "README.md",
    "README.en.md",
    "LICENSE",
    "index.html",
    "dashboard.html",
    "assets/css/style.css",
    "assets/css/widget.css",
    "assets/fonts/LICENSE.txt",
    "assets/fonts/PretendardJPVariable.woff2",
    "assets/js/cider-api.js",
    "assets/js/socket.io.min.js",
)


def main():
    parser = argparse.ArgumentParser(description="Build the standalone and Cider plugin release ZIPs.")
    parser.add_argument("version", help="Release version, for example 0.1.2")
    parser.add_argument("--output", type=Path, required=True, help="Destination directory for both ZIPs")
    args = parser.parse_args()
    if not re.fullmatch(r"[0-9]+\.[0-9]+\.[0-9]+(?:-[a-zA-Z0-9.-]+)?", args.version):
        parser.error("version must be in MAJOR.MINOR.PATCH format, optionally followed by a prerelease")

    args.output.mkdir(parents=True, exist_ok=True)
    names = (f"zuicy-widget-{args.version}.zip", f"zuicy-widget-cider-{args.version}.zip")
    for name in names:
        if (args.output / name).exists():
            parser.error(f"{args.output / name} already exists")

    files = {name: (ROOT / name).read_bytes() for name in PUBLIC_FILES}
    files["dashboard.html"] = files["dashboard.html"].replace(
        b'data-zuicy-version="dev"', f'data-zuicy-version="{args.version}"'.encode(), 1
    )
    # Use fresh defaults so local configuration and tokens cannot enter either ZIP.
    defaults = json.dumps({"bg": "art", "font": ""})
    files["widget-config.json"] = defaults + "\n"
    files["widget-config.js"] = f"window.__zuicyConfig = {defaults};\n"

    metadata = {
        "ce_prefix": "zuicy",
        "identifier": PLUGIN_ID,
        "name": "Zuicy",
        "description": "A Now Playing widget for OBS.",
        "version": args.version,
        "author": "sekkamoyou",
        "repo": "https://github.com/sekkamoyou/zuicy-widget",
        "pluginKitVersion": "4",
        "entry": {"plugin.js": {"type": "main"}},
    }
    manifest = "".join(f"{key}: {json.dumps(value)}\n" for key, value in metadata.items())
    definition = json.dumps({**metadata, "pluginKitVersion": 4}, indent=2)
    entry = (ROOT / "tools/cider-plugin.js").read_text(encoding="utf-8")
    bundled_plugin = {
        **files,
        "plugin.yml": manifest,
        "plugin.js": f"{entry}\nexport default {{ ...{definition}, setup }};\n",
    }

    with TemporaryDirectory(dir=args.output) as temporary:
        staging = Path(temporary)
        for name, contents in zip(names, (files, bundled_plugin)):
            with ZipFile(staging / name, "w", compression=ZIP_DEFLATED) as archive:
                for path, data in contents.items():
                    archive.writestr(path, data)
        for name in names:
            destination = args.output / name
            (staging / name).rename(destination)
            print(destination)


if __name__ == "__main__":
    main()
