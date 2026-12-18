import time
from typing import Any


class MemoryTTLCache:
    """Petit cache TTL en mémoire. Adapté au développement et à une instance unique."""

    def __init__(self, ttl_seconds: int = 300):
        self.ttl_seconds = ttl_seconds
        self._data: dict[str, tuple[float, Any]] = {}

    def get(self, key: str):
        item = self._data.get(key)
        if item is None:
            return None

        expires_at, value = item
        if time.monotonic() >= expires_at:
            self._data.pop(key, None)
            return None

        return value

    def set(self, key: str, value: Any):
        self._data[key] = (time.monotonic() + self.ttl_seconds, value)
