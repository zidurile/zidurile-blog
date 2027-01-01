"""Read only public counts. A failed or smaller response never replaces a backup."""
import concurrent.futures
import json
import pathlib
import re
import time
import urllib.request

path = pathlib.Path("assets/stats.json")
saved = json.loads(path.read_text()) if path.exists() else {}
slugs = re.findall(r'(?m)^\s*"?slug"?\s*:\s*"([a-zA-Z0-9_-]+)"', pathlib.Path("assets/js/posts.js").read_text(encoding="utf8"))
assert slugs
keys = ["site"] + ["page-" + page for page in ("home", "archives", "categories", "about", "tags")]
for slug in slugs:
    keys.extend(["post-" + slug, "like-" + slug])
    if not path.exists():
        keys.append("page-post-" + slug)

def read(key):
    try:
        req = urllib.request.Request("https://abacus.jasoncameron.dev/get/zidurile-blog/" + key,
                                     headers={"Origin": "https://zidurile.github.io"})
        with urllib.request.urlopen(req, timeout=15) as response:
            value = json.loads(response.read(4096))["value"]
            if type(value) is int and 0 < value < 2**53:
                return key, value
    except Exception as err:
        print(key, str(err))
    return key, 0

with concurrent.futures.ThreadPoolExecutor(6) as pool:
    for i in range(0, len(keys), 20):
        if i:
            time.sleep(11)
        for key, value in pool.map(read, keys[i:i+20]):
            key = key.removeprefix("page-") if key.startswith("page-post-") else key
            if value > saved.get(key, 0):
                saved[key] = value
if not saved:
    raise RuntimeError("No counters available")
path.write_text(json.dumps(saved, sort_keys=True, indent=2) + "\n", encoding="utf8")
