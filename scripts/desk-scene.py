"""The desk in the hero: a keyboard, a glass of chai and window light. Rendered with Blender (Cycles).
   python scene.py <wide|tall> <up|down> <width> <samples> <out.png>
   Needs: pip install bpy pillow, and the Inter Tight font as inter.ttf next to it.
   It also writes <out>.json with the outline of every key: that is components/hero/keys.json."""
import bpy, bmesh, sys, math, json, random
from mathutils import Vector, Matrix
from PIL import Image, ImageDraw, ImageFont

shape, state, width, samples, out = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), sys.argv[5]
SIZE = {"wide": (16, 9), "tall": (9, 16)}[shape]
random.seed(4)

def srgb(h):
    v = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4 for c in v) + (1,)

WHITE, PETROL, YELLOW = "#dcdcd6", "#17505c", "#f6d40c"

# ── keys: (code, legend, width in units) ─────────────────────
ROWS = [
    [("Backquote", "`", 1)] + [(f"Digit{d}", d, 1) for d in "1234567890"] + [("Minus", "-", 1), ("Equal", "=", 1), ("Backspace", "delete", 2)],
    [("Tab", "tab", 1.5)] + [(f"Key{c}", c, 1) for c in "QWERTYUIOP"] + [("BracketLeft", "[", 1), ("BracketRight", "]", 1), ("Backslash", "\\", 1.5)],
    [("CapsLock", "caps", 1.75)] + [(f"Key{c}", c, 1) for c in "ASDFGHJKL"] + [("Semicolon", ";", 1), ("Quote", "'", 1), ("Enter", "enter", 2.25)],
    [("ShiftLeft", "shift", 2.25)] + [(f"Key{c}", c, 1) for c in "ZXCVBNM"] + [("Comma", ",", 1), ("Period", ".", 1), ("Slash", "/", 1), ("ShiftRight", "shift", 2.75)],
    [("ControlLeft", "ctrl", 1.25), ("MetaLeft", "", 1.25), ("AltLeft", "alt", 1.25), ("Space", "", 6.25), ("AltRight", "alt", 1.25), ("Fn", "fn", 1.25), ("ContextMenu", "", 1.25), ("ControlRight", "ctrl", 1.25)],
]
LIGHT = ("Key", "Digit", "Space", "Comma", "Period", "Slash", "Semicolon", "Quote", "Bracket", "Minus", "Equal", "Backslash", "Backquote")

bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
def add(name, data):
    o = bpy.data.objects.new(name, data); S.collection.objects.link(o); return o

def material(name, color, rough=.5, metal=0, bump=0, scale=60):
    m = bpy.data.materials.new(name); m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    b = n["Principled BSDF"]
    b.inputs["Base Color"].default_value = srgb(color); b.inputs["Roughness"].default_value = rough; b.inputs["Metallic"].default_value = metal
    if bump:
        t = n.new("ShaderNodeTexNoise"); t.inputs["Scale"].default_value = scale; t.inputs["Detail"].default_value = 4
        c = n.new("ShaderNodeTexCoord"); l.new(c.outputs["Object"], t.inputs["Vector"])
        u = n.new("ShaderNodeBump"); u.inputs["Strength"].default_value = bump; u.inputs["Distance"].default_value = .01
        l.new(t.outputs["Fac"], u.inputs["Height"]); l.new(u.outputs["Normal"], b.inputs["Normal"])
    return m

def ring(hx, hy, r, n=10, long=0):
    r = min(r, hx, hy); pts = []
    for cx, cy, a0 in ((hx - r, hy - r, 0), (-hx + r, hy - r, 90), (-hx + r, -hy + r, 180), (hx - r, -hy + r, 270)):
        for i in range(n + 1):
            a = math.radians(a0 + 90 * i / n); pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
        if long:  # more points along the straight sides, so they can bend
            nx, ny = {0: (-hx + r, hy), 90: (-hx, -hy + r), 180: (hx - r, -hy), 270: (hx, hy - r)}[a0]; px, py = pts[-1]
            pts += [(px + (nx - px) * k / long, py + (ny - py) * k / long) for k in range(1, long)]
    return pts

def loft(name, rings, cap=True):
    verts, faces, n = [], [], len(rings[0])
    for q in rings: verts += q
    for r in range(len(rings) - 1):
        for i in range(n):
            j = (i + 1) % n; faces.append((r * n + i, r * n + j, (r + 1) * n + j, (r + 1) * n + i))
    if cap: faces.append(tuple((len(rings) - 1) * n + i for i in range(n)))
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.shade_smooth(); return me

HIGH = .5
def keycap(w):
    hx, hy = w / 2 - .028, .472
    tx, ty, bend = hx - .15, hy - .14, .05
    dish = .055 if w < 4 else -.03
    top = lambda x, y: HIGH - dish * (1 - min(1, abs(x) / tx) ** 2)
    rings = [[(x, y, 0) for x, y in ring(hx, hy, .07, long=16)]]
    for k in range(1, 9):
        t = k / 8; s = t ** .9
        rings.append([(x, y + .02 * t, (HIGH - bend) * t) for x, y in ring(hx + (tx + bend - hx) * s, hy + (ty + bend - hy) * s, .07 + .07 * t, long=16)])
    for k in range(1, 7):
        a = k / 6 * math.pi / 2; d = bend * (1 - math.cos(a))
        rings.append([(x, y + .02, HIGH - bend + bend * math.sin(a) - (HIGH - top(x, y)) * math.sin(a) ** 2) for x, y in ring(tx + bend - d, ty + bend - d, .14 - d, long=16)])
    for k in range(1, 15):
        t = 1 - k / 14
        rings.append([(x, y + .02, top(x, y)) for x, y in ring(max(tx * t, tx - ty * (1 - t)) if w > 1.6 else tx * t, ty * t, .12 * t, long=16)])
    me = loft("cap", rings, cap=False)
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts[-2 * len(rings[0]):], dist=.0005); bm.to_mesh(me); bm.free(); me.shade_smooth()
    uv = me.uv_layers.new()
    for lp in me.loops:
        v = me.vertices[lp.vertex_index].co; uv.data[lp.index].uv = (v.x / w + .5, v.y + .5)
    return me

def legend(text, w, i):
    W = int(512 * w); im = Image.new("L", (W, 512), 0); d = ImageDraw.Draw(im)
    f = ImageFont.truetype("inter.ttf", 190 if len(text) == 1 else 112); f.set_variation_by_axes([620])
    d.text((118, 262 if len(text) == 1 else 170), text, font=f, fill=255, anchor="ls")
    p = f"/tmp/leg{i}.png"; im.save(p); return bpy.data.images.load(p)

def key_material(base, ink, img):
    m = material("key", base, .48, bump=.12, scale=70); n, l = m.node_tree.nodes, m.node_tree.links
    if img:
        t = n.new("ShaderNodeTexImage"); t.image = img; img.colorspace_settings.name = "Non-Color"; t.extension = "CLIP"
        x = n.new("ShaderNodeMix"); x.data_type = "RGBA"; x.inputs["A"].default_value = srgb(base); x.inputs["B"].default_value = srgb(ink)
        l.new(t.outputs["Color"], x.inputs["Factor"]); l.new(x.outputs["Result"], n["Principled BSDF"].inputs["Base Color"])
    return m

board = add("board", None)
board.rotation_euler.z = math.radians(-11)
keys = {}; caps = {}
i = 0
for r, row in enumerate(ROWS):
    x = -7.5
    for code, text, w in row:
        o = add(code, caps.setdefault(w, None) or caps.update({w: keycap(w)}) or caps[w]); o.data = caps[w].copy()
        light = code.startswith(LIGHT)
        base = YELLOW if code == "KeyK" else WHITE if light else PETROL
        o.data.materials.append(key_material(base, "#17191a" if light else "#e8ece8", legend(text, w, i) if text else None))
        o.parent = board; o.location = (x + w / 2, 2 - r, .98 - (.2 if state == "down" else 0))
        o.rotation_euler = (math.radians([7, 3, 0, -4, -6][r]), 0, 0)
        keys[code] = o; x += w; i += 1

# ── case ─────────────────────────────────────────────────────
case = loft("case", [[(x, y, z) for x, y in ring(7.92 - a, 2.92 - a, .34 - b, 12)] for a, b, z in
    ((.06, 0, 0), (0, 0, .06), (0, 0, 1.12), (.02, 0, 1.17), (.06, .02, 1.2), (.30, .2, 1.2), (.34, .22, 1.17), (.36, .22, .74))])
c = add("case", case); c.parent = board; case.materials.append(material("alu", "#b4b8b8", .34, 1, .08, 90))
plate = loft("plate", [[(x, y, .75) for x, y in ring(7.7, 2.7, .1)]]); p = add("plate", plate); p.parent = board; plate.materials.append(material("plate", "#0d1214", .7))

# ── coiled cable from the back of the keyboard ───────────────
def tube(name, pts, r, mat):
    cu = bpy.data.curves.new(name, "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = r; cu.bevel_resolution = 6
    s = cu.splines.new("NURBS"); s.points.add(len(pts) - 1); s.use_endpoint_u = True; s.order_u = 4
    for q, v in zip(s.points, pts): q.co = (*v, 1)
    cu.materials.append(mat); return add(name, cu)
cord = material("cord", "#17505c", .75, bump=.6, scale=160)
def path(t):  # bezier along the desk
    P = [Vector(v) for v in ((1.2, 2.9, .45), (1.2, 4.4, .45), (1.6, 5.2, .45), (2.6, 6.6, .45), (3.4, 8.2, .45), (3.4, 10.5, .45), (2.6, 15, .3))]
    while len(P) > 1: P = [a.lerp(b, t) for a, b in zip(P, P[1:])]
    return P[0]
pts = []
N = 2600
for k in range(N + 1):
    t = k / N; at = path(t); d = (path(min(1, t + .002)) - path(max(0, t - .002))).normalized(); side = Vector((-d.y, d.x, 0))
    wind = min(1, max(0, (t - .24) / .02), max(0, (.62 - t) / .02)) if .24 < t < .62 else 0
    a = (t - .24) * 2 * math.pi * 74
    pts.append(tuple(at + (side * math.cos(a) + Vector((0, 0, 1)) * math.sin(a)) * .34 * wind - Vector((0, 0, .33 * (1 - wind)))))
tube("cable", pts, .085, cord).parent = board

# ── a steel tumbler of chai ──────────────────────────────────
def lathe(name, prof, ribs=0, n=160):
    rings = []
    for r, z, f in prof:
        rings.append([((r + f * ribs * abs(math.cos(6 * a))) * math.cos(a), (r + f * ribs * abs(math.cos(6 * a))) * math.sin(a), z) for a in (2 * math.pi * k / n for k in range(n))])
    return loft(name, rings)
cup = lathe("tumbler", [(.02, 0, 0), (1.05, 0, 0), (1.1, .05, 0), (1.12, .3, 0), (1.42, 3.7, 0), (1.5, 3.9, 0), (1.55, 3.95, 0), (1.55, 4.02, 0), (1.5, 4.05, 0), (1.44, 4.0, 0), (1.37, 3.7, 0), (1.08, .35, 0), (.02, .3, 0)])
cup.materials.append(material("steel", "#c9ccce", .24, 1, .05, 40))
tea = lathe("tea", [(.02, 3.02, 0), (1.18, 3.02, 0), (1.29, 3.04, 0), (1.325, 3.09, 0)][::-1])
tea.materials.append(material("tea", "#a07048", .1))
CUP = {"wide": (6.9, 5.1), "tall": (5.4, -5.6)}[shape]
for me in (cup, tea):
    o = add(me.name, me); o.location = (*CUP, 0)

# ── walnut desk ──────────────────────────────────────────────
desk = loft("desk", [[(-60, -60, 0), (60, -60, 0), (60, 60, 0), (-60, 60, 0)]]); d = add("desk", desk)
w = material("wood", "#4a2c1a", .5); n, l = w.node_tree.nodes, w.node_tree.links; bs = n["Principled BSDF"]; bs.inputs["Specular IOR Level"].default_value = .28
co = n.new("ShaderNodeTexCoord")
def noise(scale, stretch, detail=6, dist=0, vec=None, rot=0):
    mp = n.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = stretch; mp.inputs["Rotation"].default_value = (0, 0, rot); l.new(vec or co.outputs["Object"], mp.inputs["Vector"])
    t = n.new("ShaderNodeTexNoise"); t.inputs["Scale"].default_value = scale; t.inputs["Detail"].default_value = detail; t.inputs["Distortion"].default_value = dist; l.new(mp.outputs["Vector"], t.inputs["Vector"]); return t
def ramp(src, stops):
    r = n.new("ShaderNodeValToRGB"); e = r.color_ramp.elements
    while len(e) < len(stops): e.new(.5)
    for q, (pos, col) in zip(e, stops): q.position = pos; q.color = srgb(col)
    l.new(src, r.inputs["Fac"]); return r
def mix(a, b, f, how="MIX"):
    x = n.new("ShaderNodeMix"); x.data_type = "RGBA"; x.blend_type = how; l.new(a, x.inputs["A"]); l.new(b, x.inputs["B"])
    if isinstance(f, (int, float)): x.inputs["Factor"].default_value = f
    else: l.new(f, x.inputs["Factor"])
    return x.outputs["Result"]
# growth rings: bands of a slow, long field; then fine fibres and pores along the grain
field = noise(.16, (.16, 1, 1), 3, .35)
mu = n.new("ShaderNodeMath"); mu.operation = "MULTIPLY"; mu.inputs[1].default_value = 15; l.new(field.outputs["Fac"], mu.inputs[0])
fr = n.new("ShaderNodeMath"); fr.operation = "PINGPONG"; fr.inputs[1].default_value = .5; l.new(mu.outputs[0], fr.inputs[0])
bands = ramp(fr.outputs[0], [(.0, "#35211a"), (.2, "#4d3226"), (.5, "#5d4032")])
fibre = ramp(noise(3.2, (.05, 3.2, 1), 8).outputs["Fac"], [(.3, "#6e6e6e"), (.7, "#f4f4f4")])
pores = ramp(noise(7, (.09, 6, 1), 3).outputs["Fac"], [(.32, "#5c5c5c"), (.4, "#ffffff")])
tone = ramp(noise(.1, (.4, 1, 1), 2).outputs["Fac"], [(.35, "#b8b0a8"), (.65, "#ffffff")])
col = mix(bands.outputs["Color"], fibre.outputs["Color"], .75, "MULTIPLY"); col = mix(col, pores.outputs["Color"], .7, "MULTIPLY"); col = mix(col, tone.outputs["Color"], 1, "MULTIPLY")
l.new(col, bs.inputs["Base Color"])
bp = n.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = .25; bp.inputs["Distance"].default_value = .02; l.new(pores.outputs["Color"], bp.inputs["Height"]); l.new(bp.outputs["Normal"], bs.inputs["Normal"])
desk.materials.append(w); d.rotation_euler.z = math.radians(-3)

# ── light: sun through a window with a plant in it ───────────
sun = add("sun", bpy.data.lights.new("sun", "SUN")); sun.data.energy = 6.2; sun.data.angle = math.radians(2.4); sun.data.color = (1, .9, .76)
aim = Vector((-.62, .5, 1)).normalized(); sun.rotation_euler = aim.to_track_quat("Z", "Y").to_euler()
S.world = bpy.data.worlds.new("w"); S.world.use_nodes = True; bg = S.world.node_tree.nodes["Background"]; bg.inputs["Color"].default_value = (.62, .76, 1, 1); bg.inputs["Strength"].default_value = .42
fill = add("fill", bpy.data.lights.new("fill", "AREA")); fill.data.energy = 900; fill.data.size = 14; fill.data.color = (.85, .92, 1); fill.location = (-14, 16, 16); fill.rotation_euler = Vector(fill.location).to_track_quat("Z", "Y").to_euler()
black = material("black", "#222222", 1)
D = 26
def shade(name, poly):  # polygon on the desk, lifted along the sun's direction, so its shadow falls there
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(Vector((x, y, 0)) + aim * D) for x, y in poly], [], [tuple(range(len(poly)))]); me.materials.append(black)
    o = add(name, me); o.visible_camera = False; o.visible_glossy = False
def strip(ax, ay, ang, long, thick):
    u = Vector((math.cos(ang), math.sin(ang))); v = Vector((-u.y, u.x))
    q = [Vector((ax, ay)) + u * a + v * b for a, b in ((-long, -thick), (long, -thick), (long, thick), (-long, thick))]; shade("bar", [(p.x, p.y) for p in q])
A = math.radians(58)
strip(-9.5, 0, A, 60, .5); strip(5.6, 0, A, 60, .5); strip(-21, 0, A, 60, 6); strip(21, 0, A, 60, 6.5); strip(0, -7.5, A + 1.45, 60, .4)
def leaf(x, y, a, L, W):
    pts = []
    for k in range(25):
        t = k / 24; pts.append((L * t, W * math.sin(math.pi * t ** .8)))
    pts += [(px, -py) for px, py in reversed(pts[1:-1])]
    shade("leaf", [(x + px * math.cos(a) - py * math.sin(a), y + px * math.sin(a) + py * math.cos(a)) for px, py in pts])
for k in range(13):
    t = k / 12; sx, sy = -12 + 11 * t, 1.2 + 4.6 * t - 3 * t * t
    leaf(sx, sy, random.uniform(.5, 1.5), random.uniform(2, 3.1), random.uniform(.35, .55)); leaf(sx, sy, random.uniform(-1.5, -.6), random.uniform(1.8, 2.8), random.uniform(.35, .5))

# ── camera ───────────────────────────────────────────────────
bpy.context.view_layer.update()
kk = keys["KeyK"].matrix_world.translation.copy()
cam = add("cam", bpy.data.cameras.new("cam")); S.camera = cam
look, back, lens, sensor = {"wide": (Vector((-3.1, 2.9, 0)), Vector((0, -10.5, 27)), 50, 36), "tall": (Vector((.9, .6, 0)), Vector((0, -8, 24)), 50, 36)}[shape]
cam.location = look + back; cam.rotation_euler = back.to_track_quat("Z", "Y").to_euler()
cam.data.lens = lens; cam.data.sensor_width = sensor; cam.data.sensor_fit = "AUTO"
cam.data.dof.use_dof = True; cam.data.dof.focus_distance = (cam.location - kk).dot(back.normalized()); cam.data.dof.aperture_fstop = .055 * 1
S.render.resolution_x, S.render.resolution_y = width, round(width * SIZE[1] / SIZE[0])
S.render.engine = "CYCLES"; cy = S.cycles; cy.samples = samples; cy.use_adaptive_sampling = True; cy.adaptive_threshold = .02; cy.use_denoising = True; cy.denoiser = "OPENIMAGEDENOISE"; cy.max_bounces = 8; cy.caustics_refractive = False; cy.sample_clamp_indirect = 6; cy.device = "CPU"; cy.blur_glossy = 1
S.view_settings.view_transform = "AgX"; S.view_settings.look = "AgX - Medium High Contrast"; S.view_settings.exposure = .2
S.render.image_settings.file_format = "PNG"; S.render.filepath = out

# where every key is in the picture, in percent
from bpy_extras.object_utils import world_to_camera_view as view
def hull(p):
    p = sorted(set(p)); half = lambda q: [h for h in _h(q)]
    def _h(q):
        o = []
        for a in q:
            while len(o) > 1 and (o[-1][0] - o[-2][0]) * (a[1] - o[-2][1]) - (o[-1][1] - o[-2][1]) * (a[0] - o[-2][0]) <= 0: o.pop()
            o.append(a)
        return o[:-1]
    return half(p) + half(p[::-1])
bpy.context.view_layer.update()
where = {}
for code, o in keys.items():
    pts = [view(S, cam, o.matrix_world @ (Vector((v.co.x * 1.04, v.co.y * 1.04, v.co.z)))) for v in o.data.vertices]
    h = hull([(round(q.x * 100, 2), round(100 - q.y * 100, 2)) for q in pts])
    if any(-2 < x < 102 and -2 < y < 102 for x, y in h):
        keep = [h[0]]
        for q in h[1:]:
            if math.dist(q, keep[-1]) > .22: keep.append(q)
        where[code] = keep
json.dump(where, open(out.replace(".png", ".json"), "w"), separators=(",", ":"))
bpy.ops.render.render(write_still=True)
