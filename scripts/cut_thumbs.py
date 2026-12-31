"""Cut album thumbnails out of two phone screenshots. Usage: cut_thumbs.py <shot_1147> <shot_1146>"""
import os, sys
from PIL import Image, ImageFilter

OUT = os.path.join(os.path.dirname(__file__), "..", "public", "recap")
XS = [0, 308, 616]
Y = {"a": [462, 769, 1077, 1385], "b": [440, 743, 1050, 1358]}
PICK = {  # name: (screenshot, row, column)
    "t1": ("b", 0, 1), "t2": ("b", 2, 1), "t3": ("b", 2, 2), "t4": ("b", 3, 2), "t5": ("b", 3, 1), "t6": ("a", 1, 0),
    "f1": ("a", 2, 2), "f2": ("a", 3, 0), "f3": ("a", 1, 2), "f4": ("b", 1, 1), "f5": ("a", 3, 2), "f6": ("a", 1, 1),
    "l1": ("a", 0, 0), "l2": ("a", 2, 1), "l3": ("a", 2, 0), "l4": ("a", 3, 1), "l5": ("b", 1, 2), "l6": ("b", 1, 0),
}
shots = {k: Image.open(p).convert("RGB") for k, p in zip("ab", sys.argv[1:3])}
shots = {k: im.resize((921, round(im.height * 921 / im.width))) for k, im in shots.items()}
for name, (k, r, c) in PICK.items():
    box = (XS[c] + 2, Y[k][r] + 2, XS[c] + 301, Y[k][r] + 301)
    tile = shots[k].crop(box)
    if name == "l5":  # hide the video length badge
        tile = tile.crop((0, 0, 255, 255))
    tile.resize((600, 600), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.5, 60)).save(os.path.join(OUT, name + ".jpg"), quality=92)
