"""
SHA-256 helpers used for both:
1. "Record hashing" - a canonical hash of an FIR's important fields, so a
   later change to those fields can be detected against the value recorded
   on the blockchain.
2. "File hashing" - a hash of an uploaded evidence file's bytes, for the
   same tamper-detection purpose.
"""
import hashlib
import json
from typing import Any


def hash_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def hash_record(fields: dict[str, Any]) -> str:
    """
    Produce a deterministic hash of a dict of fields. Keys are sorted and
    values are serialized consistently so the same logical record always
    produces the same hash regardless of dict ordering.
    """
    canonical = json.dumps(fields, sort_keys=True, default=str, separators=(",", ":"))
    return hash_bytes(canonical.encode("utf-8"))


def hash_file(path: str) -> str:
    sha256 = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(8192), b""):
            sha256.update(chunk)
    return sha256.hexdigest()
