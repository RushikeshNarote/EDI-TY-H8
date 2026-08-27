# conftest.py — Pytest root configuration
# Sets PYTHONPATH to the project root so that "backend.app.*" and "ai_models.*" resolve correctly.
import sys
import os

# Add project root to sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))
