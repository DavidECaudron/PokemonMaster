
import time


class MemoryTTLCache:

    def __init__(self, ttl_seconds: int = 300):
        self.ttl_seconds = ttl_seconds
        self.data = {}

    def get(self, key: str):
        item = self.data.get(key)

        if item is None:
            return None

        expires_at, value = item

        if time.monotonic() >= expires_at:
            self.data.pop(key, None)
            return None

        return value

    def set(self, key: str, value):
        self.data[key] = (
            time.monotonic() + self.ttl_seconds,
            value
        )
