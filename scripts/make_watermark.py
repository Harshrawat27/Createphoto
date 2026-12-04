"""Create a transparent PNG watermark (small diagonal repeated 'ViralUGCHook') sized to a video.
Usage: python3 make_watermark.py WIDTH HEIGHT OUT.png
"""
import sys, math
from PIL import Image, ImageDraw, ImageFont

FONT = "/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf"
TEXT = "ViralUGCHook"
ANGLE = 30          # degrees, counter-clockwise
SMALL_ALPHA = 56    # 0-255 (~22%)

def main(w, h, out):
    diag = int(math.hypot(w, h)) + 20
    canvas = Image.new("RGBA", (diag, diag), (0, 0, 0, 0))
    d = ImageDraw.Draw(canvas)

    # Tiled small marks over the whole frame
    small = ImageFont.truetype(FONT, max(18, int(w * 0.05)))
    sb = d.textbbox((0, 0), TEXT, font=small)
    tw, th = sb[2] - sb[0], sb[3] - sb[1]
    gx, gy = int(tw * 3.4), int(th * 10)
    for row, y in enumerate(range(0, diag, gy)):
        off = (gx // 2) if row % 2 else 0
        for x in range(-gx, diag, gx):
            d.text((x + off, y), TEXT, font=small,
                   fill=(255, 255, 255, SMALL_ALPHA),
                   stroke_width=1, stroke_fill=(0, 0, 0, SMALL_ALPHA // 2))

    rot = canvas.rotate(ANGLE, resample=Image.BICUBIC)
    left, top = (diag - w) // 2, (diag - h) // 2
    rot.crop((left, top, left + w, top + h)).save(out)

if __name__ == "__main__":
    main(int(sys.argv[1]), int(sys.argv[2]), sys.argv[3])
