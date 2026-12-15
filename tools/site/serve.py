"""Serve the study site locally, with the byte ranges browsers need to seek in a video.

Python's built-in ``http.server`` always sends a whole file, so a video can't be skipped
through (a chapter link starts from 0:00). This adds single byte ranges (``Range: bytes=a-b``)
to it, as GitHub Pages serves them.

Usage: ``python3 tools/site/serve.py [port] [directory]`` (defaults 8765 and ``docs``).
It listens on 127.0.0.1 only.
"""

import os
import re
import sys
from functools import partial
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import BinaryIO

RANGE = re.compile(r"bytes=(\d*)-(\d*)$")


class RangeHandler(SimpleHTTPRequestHandler):
    """A static file handler that answers a single ``Range`` request with 206 Partial Content."""

    _left: int | None = None

    def send_head(self) -> BinaryIO | None:
        """Send the headers for a ranged GET, or fall back to the whole file."""
        header = self.headers.get("Range")
        path = Path(self.translate_path(self.path))
        if header is None or not path.is_file():
            return super().send_head()
        size = path.stat().st_size
        bounds = self._bounds(header, size)
        if bounds is None:
            self.send_response(HTTPStatus.REQUESTED_RANGE_NOT_SATISFIABLE)
            self.send_header("Content-Range", f"bytes */{size}")
            self.send_header("Content-Length", "0")
            self.end_headers()
            return None
        start, end = bounds
        f = path.open("rb")
        f.seek(start)
        self.send_response(HTTPStatus.PARTIAL_CONTENT)
        self.send_header("Content-Type", self.guess_type(str(path)))
        self.send_header("Content-Range", f"bytes {start}-{end}/{size}")
        self.send_header("Content-Length", str(end - start + 1))
        self.send_header("Accept-Ranges", "bytes")
        self.end_headers()
        self._left = end - start + 1
        return f

    def copyfile(self, source: BinaryIO, outputfile: BinaryIO) -> None:
        """Copy only the requested range when one was asked for."""
        left = self._left
        if left is None:
            super().copyfile(source, outputfile)
            return
        while left > 0:
            chunk = source.read(min(64 * 1024, left))
            if not chunk:
                break
            outputfile.write(chunk)
            left -= len(chunk)
        self._left = None

    @staticmethod
    def _bounds(header: str, size: int) -> tuple[int, int] | None:
        """The first and last byte of a ``bytes=a-b``, ``bytes=a-`` or ``bytes=-n`` range, or None."""
        m = RANGE.match(header.strip())
        if m is None or size == 0 or (m[1] == "" and m[2] == ""):
            return None
        if m[1] == "":
            start, end = max(0, size - int(m[2])), size - 1
        else:
            start = int(m[1])
            end = min(int(m[2]), size - 1) if m[2] else size - 1
        return (start, end) if start <= end < size else None


def main() -> None:
    """Serve the directory on 127.0.0.1 until interrupted."""
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8765
    root = Path(sys.argv[2] if len(sys.argv) > 2 else "docs").resolve()
    handler = partial(RangeHandler, directory=os.fspath(root))
    with ThreadingHTTPServer(("127.0.0.1", port), handler) as server:
        print(f"Serving {root} at http://127.0.0.1:{port}/", flush=True)
        server.serve_forever()


if __name__ == "__main__":
    main()
