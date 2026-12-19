"""Turns Puerto Rico into rows of keycaps: python scripts/island.py <folder with the map data> [preview.png]
Coast: US Census Bureau cartographic boundary file, 1:500,000 (public domain). Heights and sea floor: terrain tiles from USGS and NOAA sources.
Writes src/island.json (every key) and src/assets/sea.png (the water in eight steps of depth)."""
import json, math, struct, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
DATA, K, P = sys.argv[1], 37.0, 1.5          # K: units in one degree. P: the size of one key
LON, LAT, SQ = -66.2455, 18.2, math.cos(math.radians(18.2))
X = lambda lon: (lon - LON) * SQ * K
Z = lambda lat: (LAT - lat) * K

def rings(path):
    b, i = open(path, 'rb').read(), 100
    while i < len(b):
        l = struct.unpack('>i', b[i + 4:i + 8])[0]; c = b[i + 8:i + 8 + l * 2]; i += 8 + l * 2
        if struct.unpack('<i', c[:4])[0] != 5: continue
        n, m = struct.unpack('<ii', c[36:44]); parts = [*struct.unpack(f'<{n}i', c[44:44 + 4 * n]), m]; p = struct.unpack(f'<{2 * m}d', c[44 + 4 * n:44 + 4 * n + 16 * m])
        for a, z in zip(parts, parts[1:]): yield [(p[2 * q], p[2 * q + 1]) for q in range(a, z)]

# The land, drawn at 10 dots to a unit
D, W, H = 10, 96, 48
land = Image.new('L', (W * D, H * D)); g = ImageDraw.Draw(land)
for r in rings(f'{DATA}/cb/cb_2023_72_cousub_500k.shp'):
    if min(p[0] for p in r) > -67.6: g.polygon([((X(a) + W / 2) * D, (Z(b) + H / 2) * D) for a, b in r], fill=255, outline=255)
land = np.asarray(land.filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.MinFilter(3))) / 255

# Height above the sea, from the tiles
N, x0, y0 = 512, 160, 228
big = np.concatenate([np.concatenate([np.asarray(Image.open(f'{DATA}/t_9_{x}_{y}.png').convert('RGB')).astype(float) for x in range(160, 164)], 1) for y in range(228, 231)], 0)
big = big[..., 0] * 256 + big[..., 1] + big[..., 2] / 256 - 32768
def height(x, z):
    lon, lat = x / (SQ * K) + LON, LAT - z / K
    u = ((lon + 180) / 360 * N - x0) * 256; v = ((1 - np.arcsinh(np.tan(np.radians(lat))) / math.pi) / 2 * N - y0) * 256
    u, v = np.clip(u, 0, big.shape[1] - 2), np.clip(v, 0, big.shape[0] - 2); i, j = u.astype(int), v.astype(int); a, b = u - i, v - j
    return (big[j, i] * (1 - a) + big[j, i + 1] * a) * (1 - b) + (big[j + 1, i] * (1 - a) + big[j + 1, i + 1] * a) * b
def soft(a, s):
    n = int(s * 3); k = np.exp(-np.arange(-n, n + 1) ** 2 / (2 * s * s)); k /= k.sum()
    a = np.apply_along_axis(lambda r: np.convolve(np.pad(r, n, 'edge'), k, 'valid'), 0, a); return np.apply_along_axis(lambda r: np.convolve(np.pad(r, n, 'edge'), k, 'valid'), 1, a)
gx, gz = np.meshgrid((np.arange(W * D) + .5) / D - W / 2, (np.arange(H * D) + .5) / D - H / 2)
raw = height(gx, gz); hill = soft(np.maximum(raw, 0) * (land > .5), 9) / np.maximum(soft((land > .5).astype(float), 9), .25)
at = lambda a, x, z: float(a[min(H * D - 1, max(0, int((z + H / 2) * D))), min(W * D - 1, max(0, int((x + W / 2) * D)))])

# The seven stops are big keys in three groups, so a short trip tells the story. The die lands between the first two.
# Built, in the middle and biggest: work, projects. Learned, in the west: research and education stand where they happened, in Mayagüez. Personal, in the east: contact, hobbies.
# id: left edge in quarter keys, first row, width in quarter keys, rows. Row 0 is centred on z = 0.
STOPS = {'work': (-34, 0, 16, 3), 'projects': (6, -4, 20, 3), 'research': (-86, -2, 16, 2), 'education': (-86, 0, 16, 2), 'skills': (-64, -1, 13, 2), 'contact': (36, -1, 17, 2), 'hobbies': (39, -3, 14, 2)} # each needs land behind it, or the die rolls off the back into the sea
Q = P / 4; keys = []
def top(x, z): return .5 + 1.75 * (min(1150, max(0, at(hill, x, z))) / 1150) ** .85
def key(a, n, r, kind, rows=1, stop=None):
    x, z = (a + n / 2) * Q, (r + (rows - 1) / 2) * P; keys.append([round(x, 3), round(z, 3), n, rows, round(top(x, z), 3), kind, round(max(0, at(hill, x, z))), stop])
def fill(a, b, r, left, right):
    """Keys from a to b. left, right: whether that end is on the coast, and gets a dark, wider key."""
    n = b - a
    if n < 4: return
    if n < 8: return key(a, n, r, 'edge' if left or right else 'key')
    L = 5 + (r * 7 + 3) % 4 if left else 4; R = 5 + (r * 5 + 1) % 4 if right else 4
    while n - L - R < 0: L, R = max(4, L - 1), max(4, R - 1)
    spare = (n - L - R) % 4
    if right: R += spare
    elif left: L += spare
    else: R += spare
    if R > 9: L, R = L + R - 8, 8
    key(a, L, r, 'edge' if left else 'key')
    for q in range(a + L, b - R, 4): key(q, 4, r, 'key')
    key(b - R, R, r, 'edge' if right else 'key')
for r in range(-9, 8):
    rows = land[int((r * P - P / 2 + H / 2) * D):int((r * P + P / 2 + H / 2) * D)].mean(0); on = []
    for q in range(-128, 128): on.append(rows[int((q * Q + W / 2) * D):int(((q + 1) * Q + W / 2) * D)].mean() > .46)
    a = None; runs = []
    for i, v in enumerate(on + [False]):
        if v and a is None: a = i
        if not v and a is not None: runs.append([a - 128, i - 128]); a = None
    for i in range(len(runs) - 1, 0, -1):   # a one-key bay is closer to the truth filled in than left open
        if runs[i][0] - runs[i - 1][1] < 3: runs[i - 1][1] = runs.pop(i)[1]
    for a, b in runs:
        if 2 <= b - a < 4: b = a + 4
        cut = sorted((s, s + n) for s, r0, n, h in STOPS.values() if r0 <= r < r0 + h and s < b and s + n > a); p, left = a, True
        for s, e in cut: fill(p, s, r, left, False); p, left = e, False
        fill(p, b, r, left, True)
for id, (a, r, n, h) in STOPS.items(): key(a, n, r, 'stop', h, id)
for id, (a, r, n, rows) in STOPS.items():         # level ground round each stop
    x, z, w, h = (a + n / 2) * Q, (r + (rows - 1) / 2) * P, n * Q / 2, rows * P / 2; t = top(x, z)
    for k in keys:
        d = math.hypot(max(0, abs(k[0] - x) - w), max(0, abs(k[1] - z) - h)); f = max(0, 1 - d / 3.4); k[4] = round(k[4] + (t - k[4]) * f * f * (3 - 2 * f), 3)
assert len(STOPS) == sum(k[5] == 'stop' for k in keys)
spans = sorted((k[1] + q * P - (k[3] - 1) * P / 2, k[0] - k[2] * Q / 2, k[0] + k[2] * Q / 2) for k in keys for q in range(k[3]))
for a, b in zip(spans, spans[1:]): assert abs(a[0] - b[0]) > .1 or a[2] <= b[1] + .01, ('keys overlap', a, b)
open('src/island.json', 'w').write('[\n' + ',\n'.join(json.dumps(k, separators=(',', ':')) for k in keys) + '\n]\n')
deep = soft(np.clip(-np.where(land > .5, 0, height(gx, gz)), 0, 6500) ** .4, 8) / 6500 ** .4
MW, MH, MZ, S = 90, 39.5, 2, 26   # the desk mat: size, middle, dots to a unit. The same numbers as MAT in src/stage.js
box = ((W - MW) / 2 * D, (MZ - MH / 2 + H / 2) * D, (W + MW) / 2 * D, (MZ + MH / 2 + H / 2) * D); deep = np.asarray(Image.fromarray(deep.astype('float32')).resize((MW * S, int(MH * S)), Image.BICUBIC, box=box))
Image.fromarray((np.clip(np.floor(deep * 8.4 - .25), 0, 7) * 32).astype('uint8')).save('src/assets/sea.png', optimize=True)
print(len(keys), 'keys', {k: sum(q[5] == k for q in keys) for k in ('key', 'edge', 'stop')}, 'widths', sorted({q[2] for q in keys}), 'tops', min(q[4] for q in keys), max(q[4] for q in keys), 'x', min(q[0] for q in keys), max(q[0] for q in keys), 'z', min(q[1] for q in keys), max(q[1] for q in keys))
if len(sys.argv) > 2:
    im = Image.fromarray((land * 60 + 20).astype('uint8')).convert('RGB').resize((W * 18, H * 18)); g = ImageDraw.Draw(im)
    for x, z, n, rows, t, kind, e, s in keys:
        c = {'key': (240, 225, 195), 'edge': (110, 66, 56), 'stop': (242, 165, 46)}[kind]; f = .55 + .2 * t
        g.rounded_rectangle([(x - n * Q / 2 + W / 2) * 18 + 1, (z - rows * P / 2 + H / 2) * 18 + 1, (x + n * Q / 2 + W / 2) * 18 - 1, (z + rows * P / 2 + H / 2) * 18 - 1], 5, fill=tuple(min(255, int(v * f)) for v in c))
        if s: g.text(((x + W / 2) * 18 - 20, (z + H / 2) * 18 - 6), s, fill=(0, 0, 0))
    im.save(sys.argv[2])
