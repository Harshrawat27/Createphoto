"""Batch-process raw clips into:
  processed/preview/<slug>.mp4   muted, watermarked, max 720px wide (public)
  processed/poster/<slug>.jpg    watermarked poster frame (public)
  processed/original/<slug>.mp4  muted, untouched video stream (private)
  processed/manifest.json
Usage: python3 process_videos.py SRC_DIR [--redo-previews]
  --redo-previews  rebuild watermarked previews and posters (e.g. after changing the watermark);
                   clean originals are left untouched
"""
import sys, os, json, subprocess, re, glob

SRC = sys.argv[1]
REDO = "--redo-previews" in sys.argv
OUT = os.path.join(SRC, "processed")
WM = os.path.join(os.path.dirname(os.path.abspath(__file__)), "make_watermark.py")
for d in ("preview", "poster", "original"):
    os.makedirs(os.path.join(OUT, d), exist_ok=True)

def probe(path):
    r = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0",
        "-show_entries", "stream=width,height:format=duration", "-of", "json", path],
        capture_output=True, text=True, check=True)
    j = json.loads(r.stdout)
    s = j["streams"][0]
    return s["width"], s["height"], float(j["format"]["duration"])

files = sorted(f for f in glob.glob(os.path.join(SRC, "*.mp4")) if not re.search(r"\(\d+\)\.mp4$", f))

# Keep slugs stable across runs: a source file keeps the slug it got before,
# and new files get the next free number. Re-running never renames a clip.
manifest_path = os.path.join(OUT, "manifest.json")
old = json.load(open(manifest_path)) if os.path.exists(manifest_path) else []
slug_of = {m["source"]: m["slug"] for m in old}
next_n = max([int(m["slug"].split("-")[1]) for m in old] or [0]) + 1
REDO_WM = {}
manifest = []
for i, f in enumerate(files, 1):
    src_name = os.path.basename(f)
    if src_name in slug_of:
        slug = slug_of[src_name]
    else:
        slug = f"hook-{next_n:03d}"
        next_n += 1
    w, h, dur = probe(f)
    nw = min(720, w); nh = int(round(h * nw / w / 2) * 2); nw -= nw % 2
    pv = os.path.join(OUT, "preview", slug + ".mp4")
    po = os.path.join(OUT, "poster", slug + ".jpg")
    og = os.path.join(OUT, "original", slug + ".mp4")
    if not os.path.exists(og):
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", f, "-an", "-c:v", "copy",
                        "-movflags", "+faststart", og], check=True)
    if REDO or not os.path.exists(pv):
        wm = f"/tmp/wm_{nw}x{nh}.png"
        if REDO_WM.setdefault(wm, REDO) or not os.path.exists(wm):
            REDO_WM[wm] = False
            subprocess.run(["python3", WM, str(nw), str(nh), wm], check=True)
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", f, "-i", wm, "-filter_complex",
            f"[0:v]scale={nw}:{nh}[v];[v][1:v]overlay=0:0", "-an", "-c:v", "libx264",
            "-preset", "veryfast", "-crf", "24", "-pix_fmt", "yuv420p",
            "-movflags", "+faststart", pv], check=True)
    if REDO or not os.path.exists(po):
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-ss", str(min(1.0, dur / 2)), "-i", pv,
            "-frames:v", "1", "-vf", "scale=480:-2", "-q:v", "4", po], check=True)
    manifest.append({"slug": slug, "source": os.path.basename(f), "width": w, "height": h,
                     "duration": round(dur, 2), "bytes": os.path.getsize(og)})
    print(f"[{i}/{len(files)}] {slug}", flush=True)

manifest.sort(key=lambda m: m["slug"])
json.dump(manifest, open(manifest_path, "w"), indent=2)
print("DONE", len(manifest))
