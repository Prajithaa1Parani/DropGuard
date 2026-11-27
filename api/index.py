"""
Vercel entry point for the DropGuard backend.

Vercel runs any Python file inside the "api" folder as a serverless function.
This file does not contain any new logic: it simply loads the same Flask app
from backend/app.py, so the local version and the deployed version are identical.

On Vercel the API lives under /api (for example /api/health), while the Flask
routes are written without it (/health). The small wrapper below removes the
"/api" prefix before Flask sees the request.
"""

import sys
from pathlib import Path

# Make "backend" importable. This is also needed by the saved model, which
# refers to backend/feature_engineering.py.
sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "backend"))

from app import app  # noqa: E402  (the import must come after the path change)


class RemoveApiPrefix:
    """Turns /api/health into /health before passing the request to Flask."""

    def __init__(self, wsgi_app):
        self.wsgi_app = wsgi_app

    def __call__(self, environ, start_response):
        path = environ.get("PATH_INFO", "")
        if path == "/api" or path.startswith("/api/"):
            environ["PATH_INFO"] = path[len("/api"):] or "/"
        return self.wsgi_app(environ, start_response)


app.wsgi_app = RemoveApiPrefix(app.wsgi_app)
