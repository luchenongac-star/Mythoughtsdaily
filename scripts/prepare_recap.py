"""Crop to 3:4 and blur bystanders. Usage: python3 scripts/prepare_recap.py <dir with originals>
Writes public/recap/ (git-ignored). Files are matched by the id prefix of their name."""
import glob, os, sys
from PIL import Image, ImageOps, ImageDraw, ImageFilter

OUT = os.path.join(os.path.dirname(__file__), "..", "public", "recap")
# name: (source id, crop centre x as a fraction, bystander face ellipses x0,y0,x1,y1 in source pixels)
PHOTOS = {
    "redshirt": ("da4cca76", .5, []), "salon-red": ("ce8a3f0d", .48, [(40, 815, 190, 985)]),
    "hair": ("4da4d3e2", .5, []), "salon-white": ("c668032f", .5, []),
    "gym": ("c49baf57", .5, []), "tank": ("24a4da3e", .5, []), "topless1": ("6c59666f", .5, []),
    "topless2": ("8c6c27dc", .5, []), "lift": ("f770bb6a", .5, []), "coffee": ("c3c35ac9", .52, []),
    "bagels": ("e61a1c7c", .5, []), "digimon": ("c3d66642", .5, []),
    "concert": ("cf82e50b", .5, [(-30, 745, 62, 885), (1215, 1565, 1265, 1625), (1352, 1575, 1400, 1635),
        (1388, 1555, 1435, 1610), (1245, 1485, 1295, 1545), (945, 1490, 995, 1545), (262, 1365, 310, 1415),
        (160, 930, 195, 975), (290, 1150, 330, 1195), (315, 1210, 355, 1255)]),
    "hyrox": ("26814e23", .5, []), "flex": ("93f7768f", .5, []), "crust": ("79101b3a", .5, []),
    "silhouette": ("18024421", .5, []), "hotel": ("ed79376e", .52, []), "bromo": ("cae8650d", .5, []),
}
os.makedirs(OUT, exist_ok=True)
for name, (key, cx, faces) in PHOTOS.items():
    path = glob.glob(os.path.join(sys.argv[1], key + "*"))[0]
    im = ImageOps.exif_transpose(Image.open(path)).convert("RGB")
    for box in faces:
        mask = Image.new("L", im.size, 0)
        ImageDraw.Draw(mask).ellipse(box, fill=255)
        mask = mask.filter(ImageFilter.GaussianBlur(4))
        im = Image.composite(im.filter(ImageFilter.GaussianBlur(max(9, (box[2] - box[0]) // 5))), im, mask)
    w, h = im.size
    if w / h > .75:
        cw = round(h * .75)
        x = min(max(0, round(cx * w - cw / 2)), w - cw)
        im = im.crop((x, 0, x + cw, h))
    im.thumbnail((1440, 1920))
    im.save(os.path.join(OUT, name + ".jpg"), quality=92)
print("done", len(PHOTOS))
