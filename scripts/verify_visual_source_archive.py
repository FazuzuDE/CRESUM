"""Read-only validation of a visual-source ZIP against an independent inventory."""
import argparse
import hashlib
import json
import os
import re
import stat
import unicodedata
import zipfile
import zlib
from dataclasses import dataclass
from pathlib import Path
from typing import BinaryIO

CHUNK_BYTES = 1024 * 1024
MAX_INVENTORY_BYTES = 8 * 1024 * 1024


@dataclass(frozen=True)
class Entry:
    size: int
    sha256: str


def portable_path(name: str) -> str:
    if (
        not isinstance(name, str)
        or not name
        or "\x00" in name
        or "\\" in name
        or ":" in name
        or any(ord(char) < 32 or char in '<>"|?*' for char in name)
        or any(
            part in ("", ".", "..")
            or part.endswith((".", " "))
            or re.fullmatch(r"(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])", part.split(".")[0], re.I)
            for part in name.split("/")
        )
    ):
        raise ValueError(f"unsafe relative member path: {name!r}")
    return name


def collision_key(name: str) -> str:
    # The archive is intended for PC download, including case-insensitive
    # filesystems. Do not silently hide equivalent spellings.
    return unicodedata.normalize("NFC", name).casefold()


def add_entry(entries: dict[str, Entry], keys: set[str], path: str, entry: Entry) -> None:
    path = portable_path(path)
    key = collision_key(path)
    if key in keys:
        raise ValueError(f"duplicate inventory path: {path!r}")
    keys.add(key)
    entries[path] = entry


def reject_duplicate_json_keys(pairs: list[tuple]) -> dict:
    result: dict = {}
    for key, value in pairs:
        if key in result:
            raise ValueError(f"duplicate inventory JSON key: {key!r}")
        result[key] = value
    return result


def conflicting_parents(keys: set[str]) -> list[str]:
    conflicts = []
    for path in keys:
        parts = path.split("/")
        if any("/".join(parts[:index]) in keys for index in range(1, len(parts))):
            conflicts.append(path)
    return sorted(conflicts)


def load_inventory(path: Path) -> dict[str, Entry]:
    with path.open("rb") as stream:
        raw = stream.read(MAX_INVENTORY_BYTES + 1)
    if len(raw) > MAX_INVENTORY_BYTES:
        raise ValueError("inventory exceeds safe metadata size")
    document = json.loads(raw, object_pairs_hook=reject_duplicate_json_keys)
    if not isinstance(document, dict) or not isinstance(document.get("files"), list):
        raise ValueError("inventory has no files list")
    entries: dict[str, Entry] = {}
    keys: set[str] = set()
    for item in document["files"]:
        if not isinstance(item, dict):
            raise ValueError("invalid inventory entry")
        name, size, digest = item.get("sourcePath"), item.get("bytes"), item.get("sha256")
        if type(size) is not int or size < 0:
            raise ValueError(f"invalid byte count for {name!r}")
        if not isinstance(digest, str) or not re.fullmatch(r"[a-fA-F0-9]{64}", digest):
            raise ValueError(f"invalid SHA-256 for {name!r}")
        add_entry(entries, keys, name, Entry(size, digest.lower()))
    if not entries:
        raise ValueError("inventory contains no intended files")
    if conflicting_parents(keys):
        raise ValueError("inventory file is also an ancestor directory")
    if "totalBytes" in document and (
        type(document["totalBytes"]) is not int
        or document["totalBytes"] != sum(entry.size for entry in entries.values())
    ):
        raise ValueError("inventory totalBytes does not match intended entries")
    return entries


def stream_digest(stream: BinaryIO, limit: int) -> Entry:
    digest = hashlib.sha256()
    size = 0
    while True:
        # At most one byte past the declared size to detect a changed or
        # misleading stream, and at most one bounded chunk in memory.
        part = stream.read(min(CHUNK_BYTES, limit - size + 1))
        if not part:
            break
        size += len(part)
        if size > limit:
            raise ValueError("stream exceeds intended byte count")
        digest.update(part)
    return Entry(size, digest.hexdigest())


def file_entry(path: Path) -> Entry:
    if not path.is_file():
        raise ValueError("metadata must be a regular file")
    with path.open("rb") as stream:
        # fstat of the opened descriptor avoids trusting only path metadata.
        mode = os.fstat(stream.fileno())
        if not stat.S_ISREG(mode.st_mode):
            raise ValueError("expected a regular file")
        entry = stream_digest(stream, mode.st_size)
        if entry.size != mode.st_size:
            raise ValueError("metadata file changed while reading")
        return entry


def report_for(entries: dict[str, Entry]) -> dict:
    return {
        "expectedEntries": len(entries),
        "expectedBytes": sum(entry.size for entry in entries.values()),
        "verifiedEntries": 0,
        "verifiedBytes": 0,
        "missing": [],
        "unexpected": [],
        "duplicates": [],
        "errors": [],
    }


def checked(report: dict, name: str, expected: Entry, actual: Entry) -> None:
    if actual != expected:
        report["errors"].append({"path": name, "reason": "byte count or SHA-256 mismatch"})
    else:
        report["verifiedEntries"] += 1
        report["verifiedBytes"] += actual.size


def finish(report: dict) -> dict:
    report["verified"] = (
        report["verifiedEntries"] == report["expectedEntries"]
        and not any(report[key] for key in ("missing", "unexpected", "duplicates", "errors"))
    )
    return report


def verify_sources(root: Path, entries: dict[str, Entry]) -> dict:
    report = report_for(entries)
    root = root.resolve(strict=True)
    if not root.is_dir():
        raise ValueError("source root is not a directory")
    for name, expected in entries.items():
        candidate = root.joinpath(*name.split("/"))
        try:
            actual = candidate.resolve(strict=True)
            # Do not follow symlinked sources/ancestors, even if the resolved
            # path is still inside the declared root.
            if actual != candidate or not actual.is_relative_to(root):
                raise ValueError("source path resolves through a link")
            if not actual.is_file():
                raise ValueError("source is not a regular file")
            if actual.stat().st_size != expected.size:
                raise ValueError("source byte count differs from inventory")
            with actual.open("rb") as stream:
                checked(report, name, expected, stream_digest(stream, expected.size))
        except FileNotFoundError:
            report["missing"].append(name)
        except (OSError, ValueError):
            report["errors"].append({"path": name, "reason": "source unreadable, unsafe or wrong size"})
    return finish(report)


def verify_archive(path: Path, entries: dict[str, Entry]) -> dict:
    report = report_for(entries)
    encountered: dict[str, str] = {}
    seen_files: set[str] = set()
    file_keys: set[str] = set()
    try:
        with zipfile.ZipFile(path, "r") as archive:
            for info in archive.infolist():
                try:
                    original = info.orig_filename
                    name = portable_path(original[:-1] if info.is_dir() else original)
                    canonical = collision_key(name)
                except ValueError:
                    report["errors"].append({"path": info.filename, "reason": "unsafe ZIP member path"})
                    continue
                if canonical in encountered:
                    report["duplicates"].append(original)
                    continue
                encountered[canonical] = original
                if not info.is_dir():
                    file_keys.add(canonical)
                file_type = stat.S_IFMT(info.external_attr >> 16)
                if info.is_dir():
                    if file_type not in (0, stat.S_IFDIR) or info.file_size != 0:
                        report["errors"].append({"path": original, "reason": "non-directory ZIP entry"})
                    continue
                if name not in entries:
                    report["unexpected"].append(name)
                    continue
                seen_files.add(name)
                expected = entries[name]
                if file_type not in (0, stat.S_IFREG) or info.flag_bits & 1:
                    report["errors"].append({"path": name, "reason": "non-regular or encrypted ZIP member"})
                    continue
                if info.file_size != expected.size:
                    report["errors"].append({"path": name, "reason": "ZIP member size mismatch"})
                    continue
                try:
                    with archive.open(info, "r") as stream:
                        checked(report, name, expected, stream_digest(stream, expected.size))
                except (OSError, ValueError, RuntimeError, NotImplementedError, EOFError, zipfile.BadZipFile, zlib.error):
                    report["errors"].append({"path": name, "reason": "ZIP member unreadable or corrupt"})
    except (OSError, ValueError, RuntimeError, NotImplementedError, EOFError, zipfile.BadZipFile, zlib.error):
        report["errors"].append({"reason": "ZIP unreadable or corrupt"})
    for key in sorted(encountered):
        parts = key.split("/")
        if any("/".join(parts[:index]) in file_keys for index in range(1, len(parts))):
            report["errors"].append({"path": encountered[key], "reason": "ZIP file is also an ancestor directory"})
    report["missing"] = sorted(set(entries) - seen_files)
    return finish(report)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--inventory", type=Path, required=True, help="independent intended files inventory")
    parser.add_argument("--source-root", type=Path, help="explicit original files directory")
    parser.add_argument("--archive", type=Path, help="existing locally generated ZIP")
    parser.add_argument(
        "--metadata", nargs=2, action="append", default=[], metavar=("MEMBER", "FILE"),
        help="explicit expected archive metadata, compared to independently retained file bytes; repeatable",
    )
    args = parser.parse_args()
    if not args.archive and not args.source_root:
        parser.error("provide --archive, --source-root, or both")
    if args.metadata and not args.archive:
        parser.error("--metadata requires --archive")
    result = {
        "scope": "exact supplied intended inventory only",
        "historicalCompleteness": "not-established",
        "oracleArchiveVerified": False,
    }
    try:
        entries = load_inventory(args.inventory)
        if args.source_root:
            result["sources"] = verify_sources(args.source_root, entries)
        if args.archive:
            archive_entries = dict(entries)
            keys = {collision_key(name) for name in archive_entries}
            for name, local in args.metadata:
                add_entry(archive_entries, keys, name, file_entry(Path(local)))
            if conflicting_parents(keys):
                raise ValueError("intended archive file is also an ancestor directory")
            result["archive"] = verify_archive(args.archive, archive_entries)
        result["verified"] = all(
            result[key]["verified"] for key in ("sources", "archive") if key in result
        )
    except (OSError, ValueError, TypeError) as error:
        result["verified"] = False
        result["error"] = str(error)
    print(json.dumps(result, indent=2, ensure_ascii=True))
    return 0 if result["verified"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
