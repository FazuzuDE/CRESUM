import hashlib
import io
import json
import stat
import subprocess
import sys
import tempfile
import unittest
import warnings
import zipfile
from pathlib import Path

from verify_visual_source_archive import (
    CHUNK_BYTES, Entry, file_entry, load_inventory, stream_digest, verify_archive, verify_sources,
)

HERE = Path(__file__).resolve().parent


def entry(data: bytes) -> Entry:
    return Entry(len(data), hashlib.sha256(data).hexdigest())


class ArchiveVerificationTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.root = Path(self.temp.name)
        self.archive = self.root / "source.zip"
        self.inventory = self.root / "inventory.json"
        self.items = {"originals/one.png": b"synthetic A", "prompts/two.txt": b"synthetic B"}
        self.expected = {name: entry(data) for name, data in self.items.items()}

    def tearDown(self):
        self.temp.cleanup()

    def create_inventory(self, rows=None, total=None):
        rows = rows if rows is not None else [
            {"sourcePath": name, "bytes": item.size, "sha256": item.sha256}
            for name, item in self.expected.items()
        ]
        self.inventory.write_text(json.dumps({
            "files": rows,
            "totalBytes": sum(row["bytes"] for row in rows) if total is None else total,
        }))

    def make_archive(self, items=None):
        with zipfile.ZipFile(self.archive, "w", zipfile.ZIP_DEFLATED) as archive:
            for name, data in (self.items.items() if items is None else items):
                with warnings.catch_warnings():
                    warnings.simplefilter("ignore", UserWarning)
                    archive.writestr(name, data)

    def test_exact_inventory_and_existing_archive_read_only(self):
        self.create_inventory()
        self.make_archive()
        before = self.archive.read_bytes()
        report = verify_archive(self.archive, load_inventory(self.inventory))
        self.assertTrue(report["verified"])
        self.assertEqual(report["verifiedEntries"], 2)
        self.assertEqual(report["verifiedBytes"], sum(map(len, self.items.values())))
        self.assertEqual(self.archive.read_bytes(), before)

    def test_missing_unexpected_and_equal_size_changed_bytes(self):
        self.make_archive([("originals/one.png", b"synthetic X"), ("other.txt", b"unexpected")])
        report = verify_archive(self.archive, self.expected)
        self.assertFalse(report["verified"])
        self.assertEqual(report["missing"], ["prompts/two.txt"])
        self.assertEqual(report["unexpected"], ["other.txt"])
        self.assertEqual(report["errors"][0]["path"], "originals/one.png")

    def test_duplicate_and_case_collision(self):
        self.make_archive([*self.items.items(), ("originals/one.png", b"duplicate"), ("ORIGINALS/ONE.PNG", b"collision")])
        report = verify_archive(self.archive, self.expected)
        self.assertFalse(report["verified"])
        self.assertEqual(len(report["duplicates"]), 2)

    def test_truncated_zip_and_corrupt_member(self):
        self.make_archive()
        self.archive.write_bytes(self.archive.read_bytes()[:-25])
        report = verify_archive(self.archive, self.expected)
        self.assertFalse(report["verified"])
        self.assertEqual(len(report["missing"]), 2)
        with zipfile.ZipFile(self.archive, "w", zipfile.ZIP_STORED) as archive:
            for name, data in self.items.items():
                archive.writestr(name, data)
        payload = self.archive.read_bytes().replace(b"synthetic A", b"synthetic X", 1)
        self.archive.write_bytes(payload)
        report = verify_archive(self.archive, self.expected)
        self.assertFalse(report["verified"])
        self.assertEqual(report["verifiedEntries"], 1)
        self.assertIn("corrupt", report["errors"][0]["reason"])

    def test_unsafe_paths_and_symlink_member(self):
        self.make_archive([*self.items.items(), ("../outside", b"x"), ("C:/drive", b"x"), ("bad/NUL.txt", b"x")])
        report = verify_archive(self.archive, self.expected)
        self.assertFalse(report["verified"])
        self.assertEqual(len(report["errors"]), 3)
        info = zipfile.ZipInfo("originals/one.png")
        info.create_system = 3
        info.external_attr = (stat.S_IFLNK | 0o777) << 16
        with zipfile.ZipFile(self.archive, "w") as archive:
            archive.writestr(info, self.items["originals/one.png"])
            archive.writestr("prompts/two.txt", self.items["prompts/two.txt"])
        self.assertFalse(verify_archive(self.archive, self.expected)["verified"])
        self.make_archive([*self.items.items(), ("originals/one.png/child/", b"")])
        report = verify_archive(self.archive, self.expected)
        self.assertFalse(report["verified"])
        self.assertIn("ancestor", report["errors"][0]["reason"])

    def test_directory_entry_is_not_a_source_file(self):
        self.make_archive([("originals/", b""), *self.items.items()])
        self.assertTrue(verify_archive(self.archive, self.expected)["verified"])

    def test_inventory_must_have_exact_unique_valid_records(self):
        self.create_inventory(total=0)
        with self.assertRaisesRegex(ValueError, "totalBytes"):
            load_inventory(self.inventory)
        row = {"sourcePath": "a.png", "bytes": 1, "sha256": "a" * 64}
        for invalid in [
            [row, {**row, "sourcePath": "A.PNG"}],
            [{**row, "sourcePath": "../a"}],
            [{**row, "sha256": "invalid"}],
            [{**row, "bytes": True}],
            [row, {**row, "sourcePath": "a.png/child"}],
            [],
        ]:
            self.create_inventory(invalid)
            with self.assertRaises(ValueError):
                load_inventory(self.inventory)
        self.inventory.write_text('{"files": [], "files": []}')
        with self.assertRaisesRegex(ValueError, 'duplicate inventory JSON key'):
            load_inventory(self.inventory)

    def test_source_root_missing_wrong_hash_and_link(self):
        (self.root / "originals").mkdir()
        (self.root / "prompts").mkdir()
        (self.root / "originals/one.png").write_bytes(b"synthetic X")
        report = verify_sources(self.root, self.expected)
        self.assertFalse(report["verified"])
        self.assertEqual(report["missing"], ["prompts/two.txt"])
        (self.root / "originals/one.png").write_bytes(self.items["originals/one.png"])
        (self.root / "prompts/two.txt").symlink_to(self.root / "originals/one.png")
        report = verify_sources(self.root, self.expected)
        self.assertFalse(report["verified"])
        self.assertNotEqual(report["errors"], [])
        (self.root / "prompts/two.txt").unlink()
        (self.root / "prompts/two.txt").write_bytes(self.items["prompts/two.txt"])
        self.assertTrue(verify_sources(self.root, self.expected)["verified"])

    def test_large_member_streamed_and_exact_count_enforced(self):
        # More than 20 MiB exceeds the app's separate portable backup file cap.
        # The offline verifier must stream, never extract or read all bytes.
        class Bounded(io.BytesIO):
            def read(self, n=-1):
                self_test.assertGreaterEqual(n, 0)
                self_test.assertLessEqual(n, CHUNK_BYTES)
                return super().read(n)
        self_test = self
        data = b"visual fixture\x00" * (2 * 1024 * 1024)
        expected = entry(data)
        self.assertEqual(stream_digest(Bounded(data), len(data)), expected)
        with self.assertRaisesRegex(ValueError, "exceeds"):
            stream_digest(Bounded(data), len(data) - 1)
        self.make_archive([("large.png", data)])
        report = verify_archive(self.archive, {"large.png": expected})
        self.assertTrue(report["verified"])
        self.assertEqual(report["verifiedBytes"], len(data))

    def test_cli_metadata_and_historical_boundary(self):
        self.create_inventory()
        self.make_archive([*self.items.items(), ("manifest.json", self.inventory.read_bytes())])
        cmd = [sys.executable, "-B", str(HERE / "verify_visual_source_archive.py"),
               "--inventory", str(self.inventory), "--archive", str(self.archive)]
        result = subprocess.run(cmd, capture_output=True, text=True, check=False)
        self.assertEqual(result.returncode, 1)
        self.assertEqual(json.loads(result.stdout)["archive"]["unexpected"], ["manifest.json"])
        result = subprocess.run(cmd + ["--metadata", "manifest.json", str(self.inventory)],
                                capture_output=True, text=True, check=False)
        self.assertEqual(result.returncode, 0, result.stdout)
        report = json.loads(result.stdout)
        self.assertTrue(report["verified"])
        self.assertEqual(report["historicalCompleteness"], "not-established")
        self.assertFalse(report["oracleArchiveVerified"])

    def test_actual_committed_equipment_reference_matches_its_retained_manifest(self):
        # This is selected WebP evidence, not the original historical PNG.
        source = HERE.parent / "assets" / "visual-references" / "equipment-style-v1"
        manifest = source / "manifest.json"
        reference = json.loads(manifest.read_text())["reference"]
        name = reference["file"]
        intended = {name: Entry(reference["bytes"], reference["sha256"])}
        self.assertTrue(verify_sources(source, intended)["verified"])
        with zipfile.ZipFile(self.archive, "w", zipfile.ZIP_DEFLATED) as archive:
            archive.write(source / name, name)
            archive.write(manifest, "manifest.json")
        intended["manifest.json"] = file_entry(manifest)
        result = verify_archive(self.archive, intended)
        self.assertTrue(result["verified"])
        self.assertEqual(result["verifiedEntries"], 2)

    def test_checked_in_inventory_is_internally_consistent(self):
        inventory = load_inventory(HERE.parent / "docs" / "visual-archive-backfill.json")
        self.assertGreater(len(inventory), 0)


if __name__ == "__main__":
    unittest.main()
