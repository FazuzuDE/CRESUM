import sys
import time
from http.client import HTTPConnection, HTTPException
from pathlib import Path

directory = Path(sys.argv[1])
group = next(
    line[3:]
    for line in Path("/proc/self/cgroup").read_text().splitlines()
    if line.startswith("0::")
)
memory_current = Path("/sys/fs/cgroup") / group.lstrip("/") / "memory.current"
samples = failures = 0
peak_memory = None
slowest = 0.0

while True:
    start = time.monotonic()
    connection = HTTPConnection("127.0.0.1", 8081, timeout=2)
    try:
        connection.request("GET", "/status")
        with connection.getresponse() as response:
            healthy = (
                response.status == 200
                and response.read(64).strip() == b"packager-status:running"
            )
    except (OSError, HTTPException):
        healthy = False
    finally:
        connection.close()
    slowest = max(slowest, time.monotonic() - start)
    if memory_current.is_file():
        peak_memory = max(peak_memory or 0, int(memory_current.read_text()))
    samples += 1
    failures += int(not healthy)
    if samples == 1:
        (directory / ("ready" if healthy else "first-failed")).touch()
    if (directory / "stop").exists():
        break
    time.sleep(5)

memory_report = (
    f"{peak_memory / 2**30:.2f} GiB" if peak_memory is not None else "unavailable"
)
report = (
    f"Expo Preview probes: {samples - failures}/{samples} passed (localhost)\n"
    f"Slowest Expo Preview probe: {slowest * 1000:.0f} ms\n"
    f"Peak sampled runner RAM: {memory_report}\n"
)
(directory / "report.tmp").write_text(report)
if failures:
    (directory / "failed").touch()
(directory / "report.tmp").replace(directory / "report")
