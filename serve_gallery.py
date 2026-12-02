"""Serve the static site with a live index of public gallery photos."""

import argparse
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from io import BytesIO
import json
from pathlib import Path
from urllib.parse import urlsplit


SITE = Path(__file__).resolve().parent
PHOTOS = SITE / "gallery" / "photos"
IMAGE_TYPES = {".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif"}
PUBLIC_TYPES = IMAGE_TYPES | {".svg", ".html", ".css", ".js", ".xml", ".txt"}
PAGES = {
    "about-us", "assets", "contact-us", "doctors", "gallery", "general-dentistry",
    "general-practitioner", "laboratory", "obstetrics-gynecology", "pharmacy", "services",
}
ROOT_FILES = {"index.html", "index-en.html", "home.css", "home.js", "robots.txt", "sitemap.xml"}


def photo_index():
    photos = []
    for path in PHOTOS.iterdir():
        if path.name.startswith(".") or path.suffix.lower() not in IMAGE_TYPES or path.is_symlink():
            continue
        try:
            if path.is_file():
                photos.append({"name": path.name, "version": path.stat().st_mtime_ns})
        except FileNotFoundError:
            continue
    photos.sort(key=lambda photo: (-photo["version"], photo["name"].casefold()))
    for photo in photos:
        photo["version"] = str(photo["version"])
    return json.dumps(photos, ensure_ascii=True).encode("utf-8")


class SiteHandler(SimpleHTTPRequestHandler):
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map, ".webp": "image/webp", ".avif": "image/avif"}

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(SITE), **kwargs)

    def send_head(self):
        if urlsplit(self.path).path == "/gallery/photos.json":
            payload = photo_index()
            self.send_response(200)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(payload)))
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            return BytesIO(payload)

        target = Path(self.translate_path(self.path))
        relative = target.relative_to(SITE)
        parts = relative.parts
        allowed = not parts or (
            not any(part.startswith(".") for part in parts)
            and (parts[0] in PAGES or (len(parts) == 1 and parts[0] in ROOT_FILES))
            and target.resolve().is_relative_to(SITE)
            and (target.is_dir() or target.suffix.lower() in PUBLIC_TYPES)
        )
        if not allowed:
            self.send_error(404)
            return None
        return super().send_head()

    def list_directory(self, path):
        self.send_error(404)
        return None


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=8000)
    parser.add_argument("--build-index", action="store_true", help="Write gallery indexes for static hosting and local files")
    options = parser.parse_args()
    if options.build_index:
        payload = photo_index()
        for filename, content in (
            ("photos.json", payload),
            ("photos-index.js", b"window.galleryPhotoSnapshot = " + payload + b";\n"),
        ):
            destination = PHOTOS.parent / filename
            temporary = destination.with_name(filename + ".tmp")
            temporary.write_bytes(content)
            temporary.replace(destination)
    else:
        with ThreadingHTTPServer(("127.0.0.1", options.port), SiteHandler) as server:
            print(f"Site preview: http://127.0.0.1:{options.port}/", flush=True)
            server.serve_forever()
