"""Traçado da cidade do mapa da campanha: terreno, bairros, setores e rede.

Só dados e geometria plana (sem Blender), para a cena (city_map_scene.py) e o
pós-processamento (build_city_map.py) lerem a mesma planta.

Chão em unidades de mundo: x para leste, y para o norte; a câmera olha do sul.
A cidade cresceu em camadas: as Docas e a bacia do porto ao sul, o canal que
desce do oeste até a bacia, a cidade velha no meio, a ferrovia e as indústrias
a leste e o planalto de AURORA ao norte, com a torre na ponta oeste.
"""

import math
from collections import Counter
from itertools import pairwise

PLATEAU_H = 3.2  # altura do planalto de AURORA
# ------------------------------------------------------------------ câmera
CAMERA_ELEVATION = 46.0  # graus acima do horizonte
CAMERA_YAW = -8.0  # mostra as laterais das fachadas e a profundidade do cais
CAMERA_TARGET = (0.0, 23.0, 0.0)
ORTHO_SCALE = 252.0

# ------------------------------------------------------------------ água
# Canal: do oeste até o canto noroeste da bacia do porto.
RIVER = [
    (-150.0, 2.0),
    (-122.0, 1.0),
    (-98.0, -4.0),
    (-76.0, -2.0),
    (-62.0, -7.0),
    (-51.0, -16.0),
    (-41.0, -26.0),
]
RIVER_W = 8.0


def offset_line(points, d):
    """Paralela à linha, a uma distância d à esquerda do sentido dos pontos."""
    out = []
    n = len(points)
    for i, (x, y) in enumerate(points):
        ax, ay = points[max(i - 1, 0)]
        bx, by = points[min(i + 1, n - 1)]
        tx, ty = bx - ax, by - ay
        length = math.hypot(tx, ty) or 1.0
        out.append((x - ty / length * d, y + tx / length * d))
    return out


NORTH_BANK = offset_line(RIVER, RIVER_W / 2)
SOUTH_BANK = offset_line(RIVER, -RIVER_W / 2)

# Margem norte: quase toda a cidade. A bacia do porto fica entre x = -44 e -4,
# com o cais norte em y = -24; o terminal de contêineres avança no mar a leste.
LAND_NORTH = [
    (-150.0, 140.0),
    (150.0, 140.0),
    (150.0, -60.0),
    (112.0, -60.0),
    (110.0, -73.0),
    (48.0, -73.0),
    (46.0, -61.0),
    (28.0, -60.0),
    (-4.0, -59.0),
    (-4.0, -24.0),
    (-36.0, -24.0),
    *reversed(NORTH_BANK),
]
# Margem sul: o Bunker e os galpões do porto velho.
LAND_SOUTH = [
    *SOUTH_BANK,
    (-44.0, -30.0),
    (-44.0, -56.0),
    (-62.0, -58.0),
    (-92.0, -60.0),
    (-122.0, -61.0),
    (-150.0, -62.0),
]
LANDS = (LAND_NORTH, LAND_SOUTH)

# Planalto de AURORA: forma irregular, mais largo a leste, onde fica o campus.
PLATEAU = [
    (-62.0, 48.0),
    (-50.0, 42.0),
    (-20.0, 41.0),
    (10.0, 42.0),
    (36.0, 40.0),
    (54.0, 42.0),
    (61.0, 52.0),
    (59.0, 70.0),
    (49.0, 84.0),
    (20.0, 89.0),
    (-14.0, 89.0),
    (-44.0, 87.0),
    (-60.0, 77.0),
    (-65.0, 62.0),
]
# Rampas do planalto: (pé na avenida, topo na borda), com o portão de AURORA.
RAMPS = [
    ((60.0, 34.0), (56.8, 46.4)),
    ((-49.0, 34.0), (-49.0, 42.0)),
]
RAMP_W = 5.0

# ------------------------------------------------------------------ setores
# (id, centro, direção u do marco em graus, raio ocupado, nó na rede de serviço)
# O marco do setor fica no referencial (u, v); a entrada fica do lado -u. O nó é
# o ponto da avenida em frente à entrada, onde o jogo desenha o marcador.
ROUTING_CENTER = (36, -8)


def spoke(angle):
    """Ponta de um dos três acessos radiais da rotatória."""
    a = math.radians(angle)
    return (ROUTING_CENTER[0] + 15 * math.cos(a), ROUTING_CENTER[1] + 15 * math.sin(a))


SURFACE = [
    ("vila-variaveis", (14.0, -44.0), 0.0, 18.0, (17.0, -27.0)),
    ("vale-condicoes", ROUTING_CENTER, 20.0, 15.0, spoke(200)),
    ("ninho-listas", (80.0, -48.0), -40.0, 19.0, (65.0, -35.5)),
    ("montanha-loops", (88.0, 14.0), 30.0, 16.0, (69.0, 4.5)),
    ("floresta-funcoes", (82.0, 54.0), 45.0, 13.0, (69.0, 43.5)),
    ("cripta-dicionarios", (-82.0, 63.0), 135.0, 14.0, (-71.0, 51.5)),
    ("fortaleza-oop", (-83.0, 22.0), 180.0, 14.0, (-66.5, 22.0)),
    ("bunker-excecoes", (-82.0, -34.0), 225.0, 13.0, (-71.5, -23.5)),
]
SPINE_Y = 62.0  # eixo de serviço do campus, onde as instalações se ligam
# Instalações do Core no planalto: (id, centro, nó no eixo de serviço).
CORE = [
    ("refinaria-dados", (44.0, 50.0), (44.0, SPINE_Y)),
    ("sala-comando-visual", (31.0, 74.0), (31.0, SPINE_Y)),
    ("laboratorio-neural", (17.0, 50.0), (17.0, SPINE_Y)),
    ("nucleo-sintetico", (3.0, 75.0), (3.0, SPINE_Y)),
    ("camara-probabilidades", (-9.0, 50.0), (-9.0, SPINE_Y)),
    ("cronograma-temporal", (-20.0, 75.0), (-20.0, SPINE_Y)),
    ("sintetizador-linguagem", (-28.0, 49.0), (-28.0, SPINE_Y)),
]
ORACLE = "oraculo-generativo"
TOWER = (-45.0, 66.0)
ORACLE_NODE = (-36.0, SPINE_Y)
CORE_FACILITY_R = 6.5
LEAD_FROM = "bunker-excecoes"  # os relatórios do Bunker apontam para AURORA


def arc_points(c, r, d0, d1, step=12.0):
    k = max(1, math.ceil(abs(d1 - d0) / step))
    return [
        (
            c[0] + r * math.cos(math.radians(d0 + (d1 - d0) * i / k)),
            c[1] + r * math.sin(math.radians(d0 + (d1 - d0) * i / k)),
        )
        for i in range(k + 1)
    ]


# Planta viária. Cada trecho físico é construído uma vez, mesmo quando duas
# etapas da campanha passam por ele. Os cruzamentos são vértices compartilhados.
DOCK, ROUTER, YARD, PLANT, LAB, ARCHIVE, FORT, BUNKER = [s[-1] for s in SURFACE]
WEST, EAST = (-66.5, 34), (69, 34)
QUAY, JUNCTION = (17, -15), (-66.5, -23.5)
BOULEVARD = [WEST, RAMPS[1][0], (-32, 34), (-15, 34), (17, 34), (39, 34), RAMPS[0][0], EAST]
CANAL = [FORT, (-66.5, 4), JUNCTION]
OLD_BRIDGE = [JUNCTION, (-61, -23.5), (-49, -6), (-49, 12), RAMPS[1][0]]
NORTH_GATE = [RAMPS[1][1], (-46, 53), ORACLE_NODE]
UPHILL = [WEST, (-68, 40), ARCHIVE]
FREIGHT = [YARD, (69, -30), (69, -6), PLANT]
FACTORY = [PLANT, (69, 20), EAST, LAB]
DOCK_ST = [DOCK, QUAY, ROUTER]
RING = arc_points(SURFACE[1][1], 6.6, 200, 320)
EXIT = [spoke(320), (52, -19), (55, -22), (55, -30), (60, -35.5), YARD]
ROADS = [
    (5.6, [*BOULEVARD, (150, 34)]),
    (4.6, [*reversed(UPHILL), *CANAL]),
    (4.4, [(-74.6, -26.6), BUNKER, *OLD_BRIDGE]),
    # Acessos curtos até os portões e as docas de carga.
    (3.6, [ARCHIVE, (-76.5, 57.5)]),
    (3.6, [FORT, (-73, 22)]),
    (3.6, [PLANT, (78, 8)]),
    (3.6, [LAB, (73.5, 46.5)]),
    (3.6, [YARD, (70.5, -40)]),
    (4.0, [(-150, 40), (-68, 40)]),
    (4.0, [(-150, 11), (-120, 9.5), (-98, 5), (-76, 4), (-66.5, 4)]),
    (4.0, [(-150, -55), (-100, -52), (-65, -52), (-61, -48), (-61, -23.5)]),
    # Ruas residenciais, orla e praça do mercado.
    (3.3, [(-49, 12), (-32, 12), (-15, 12)]),
    (3.4, [(-49, -6), (-32, -6), (-15, -6), (17, -6)]),
    (3.6, [(-15, -19), (-15, -6), (-15, 12), (-15, 20), (-15, 34)]),
    (4.0, [(-32, 34), (-32, 12), (-32, -6), (-32, -15), (-28, -19),
           (-15, -19), (8, -19), (12, -17.4), QUAY]),
    (4.2, [(17, -32), DOCK, QUAY, (17, -6), (17, 20), (17, 34)]),
    (3.6, [QUAY, ROUTER]),
    (4.0, [(-15, 20), (17, 20), (39, 20), (69, 20)]),
    (4.2, [spoke(80), (39, 20), (39, 34)]),
    # Zona industrial e acesso ao terminal.
    (4.0, EXIT),
    (5.2, [*FREIGHT, *FACTORY[1:]]),
    (4.2, [(69, -6), (150, -6)]),
    (4.0, [(-150, 96), (-62, 92), (60, 94), (150, 92)]),
]
RAIL = [(150, -25), (61, -25)]
RAIL_YARD = [(75, -29.5), (98, -29.5), (108, -26.3)]
CROSSING = (FREIGHT[1][0], RAIL[0][1])

_degree = Counter(p for _, path in ROADS for edge in pairwise(path) for p in edge)
JUNCTIONS = {p for p, degree in _degree.items() if degree >= 3}
JUNCTIONS.update(foot for foot, _ in RAMPS)
JUNCTIONS.update((CROSSING, LAB, ARCHIVE, BUNKER, YARD, DOCK))


def shared_lane(points):
    """Ida e volta usam lados opostos da via. As pontas convergem nos nós."""
    lane = offset_line(points, -0.68)
    # Transição suave nos últimos dois metros antes de cada marcador.
    for i, j in ((0, 1), (-1, -2)):
        x, y = lane[i]
        dx, dy = lane[j][0] - x, lane[j][1] - y
        t = 2 / math.hypot(dx, dy)
        lane[i] = (x + t * dx, y + t * dy)
    return [points[0], *lane, points[-1]]


# O percurso luminoso segue o eixo das ruas e o anel da própria rotatória.
_routes = [
    DOCK_ST,
    [ROUTER, *RING, *EXIT],
    FREIGHT,
    [*FACTORY[:-2], *shared_lane([EAST, LAB])],
    [*shared_lane([LAB, EAST]), *reversed(BOULEVARD[1:-1]), *shared_lane(UPHILL)],
    [*shared_lane(UPHILL[::-1]), FORT],
    [*CANAL[:-1], *shared_lane([JUNCTION, BUNKER])],
]
LINKS = [
    (a[0], b[0], "dependency", path)
    for (a, b), path in zip(pairwise(SURFACE), _routes, strict=True)
]
_core_ids = [cid for cid, _, _ in CORE] + [ORACLE]
_core_nodes = [node for _, _, node in CORE] + [ORACLE_NODE]
for (a, b), (pa, pb) in zip(pairwise(_core_ids), pairwise(_core_nodes)):
    LINKS.append((a, b, "dependency", [pa, pb]))
LINKS.append((LEAD_FROM, ORACLE, "lead", [*shared_lane([BUNKER, JUNCTION]), *OLD_BRIDGE[1:], *NORTH_GATE]))

# Rack de tubos entre o pátio do Ninho e a usina; linhas de transmissão saindo
# da usina e chegando pelo oeste.
PIPES = [[(78.0, -31.0), (79.0, -12.0), (80.0, -1.0)]]
POWER_LINES = [
    [(100.0, 28.0), (150.0, 30.0)],
    [(-150.0, 28.0), (-100.0, 31.0)],
]

# ------------------------------------------------------------------ bairros
# (nome, estilo, ângulo da grade em graus, (largura, fundo) do quarteirão, rua,
# polígono). Cada bairro tem a própria grade; os setores e as avenidas abrem
# espaço nela.
ZONES = [
    (
        "porto_leste",
        "port",
        0.0,
        (12.0, 8.0),
        3.0,
        [(-4.0, -59.0), (46.0, -61.0), (48.0, -26.0), (28.0, -20.0), (-4.0, -22.0)],
    ),
    (
        "conteineres",
        "yard",
        0.0,
        (13.0, 6.5),
        3.0,
        [(46.0, -73.0), (112.0, -73.0), (150.0, -60.0), (150.0, -29.0), (48.0, -29.0)],
    ),
    (
        "ferrovia",
        "industrial",
        0.0,
        (15.0, 10.0),
        3.5,
        [(48.0, -29.0), (150.0, -29.0), (150.0, 36.0), (62.0, 36.0), (46.0, -2.0)],
    ),
    (
        "cidade_velha",
        "oldtown",
        0.0,
        (12.0, 8.5),
        2.8,
        [
            (-36.0, -21.0),
            (16.0, -17.0),
            (24.0, 2.0),
            (30.0, 31.0),
            (-48.0, 31.0),
            (-48.0, 4.0),
            (-58.0, -2.0),
        ],
    ),
    (
        "bairro_leste",
        "slabs",
        0.0,
        (13.0, 9.0),
        3.0,
        [(44.0, -2.0), (66.0, -2.0), (66.0, 31.5), (36.0, 31.5)],
    ),
    (
        "nordeste",
        "workshops",
        -24.0,
        (14.0, 10.0),
        3.5,
        [(62.0, 37.0), (150.0, 37.0), (150.0, 140.0), (58.0, 140.0), (61.0, 52.0)],
    ),
    (
        "norte",
        "admin",
        0.0,
        (15.0, 11.0),
        3.5,
        [(-66.0, 89.0), (58.0, 89.0), (58.0, 140.0), (-66.0, 140.0)],
    ),
    (
        "noroeste",
        "admin",
        6.0,
        (13.0, 9.5),
        3.0,
        [
            (-150.0, 37.0),
            (-62.0, 37.0),
            (-66.0, 62.0),
            (-60.0, 80.0),
            (-66.0, 140.0),
            (-150.0, 140.0),
        ],
    ),
    (
        "oeste",
        "slabs",
        0.0,
        (13.0, 9.0),
        3.0,
        [(-150.0, 13.0), (-64.0, 10.0), (-62.0, 36.0), (-150.0, 36.0)],
    ),
    (
        "margem_sul",
        "port",
        -4.0,
        (12.0, 8.0),
        3.0,
        [(-150.0, -62.0), (-44.0, -58.0), (-44.0, -28.0), (-150.0, -4.0)],
    ),
    ("campus", "campus", 0.0, (10.0, 5.5), 4.0, PLATEAU),
    # Sobras de terreno entre os bairros: lotes mistos numa grade quase reta.
    (
        "entremeios",
        "mixed",
        4.0,
        (12.0, 9.0),
        3.0,
        [(-150.0, -80.0), (150.0, -80.0), (150.0, 140.0), (-150.0, 140.0)],
    ),
]


# ------------------------------------------------------------------ geometria
def point_in_poly(x, y, poly):
    inside = False
    n = len(poly)
    for i in range(n):
        x1, y1 = poly[i]
        x2, y2 = poly[(i + 1) % n]
        if (y1 > y) != (y2 > y):
            t = (y - y1) / (y2 - y1)
            if x < x1 + t * (x2 - x1):
                inside = not inside
    return inside


def seg_dist(x, y, a, b):
    ax, ay = a
    bx, by = b
    vx, vy = bx - ax, by - ay
    t = max(0.0, min(1.0, ((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy or 1.0)))
    return math.hypot(x - (ax + t * vx), y - (ay + t * vy))


def poly_dist(x, y, points):
    """Distância de um ponto até uma linha poligonal aberta."""
    return min(seg_dist(x, y, a, b) for a, b in pairwise(points))


def on_land(x, y):
    return any(point_in_poly(x, y, land) for land in LANDS)


def on_plateau(x, y):
    return point_in_poly(x, y, PLATEAU)


def ramp_height(x, y):
    """Altura sobre uma rampa do planalto, ou None fora delas."""
    for (ax, ay), (bx, by) in RAMPS:
        vx, vy = bx - ax, by - ay
        length2 = vx * vx + vy * vy
        t = ((x - ax) * vx + (y - ay) * vy) / length2
        if -0.02 <= t <= 1.02 and seg_dist(x, y, (ax, ay), (bx, by)) < RAMP_W / 2 + 0.3:
            return max(0.0, min(1.0, t)) * (PLATEAU_H + 0.02) + 0.08 * (1 - t)
    return None


def ground_height(x, y):
    """Altura do chão sob um ponto: planalto, rampa ou cidade (pontes incluídas)."""
    if on_plateau(x, y):
        return PLATEAU_H + 0.02
    z = ramp_height(x, y)
    return 0.08 if z is None else z


def sector_frame(deg):
    a = math.radians(deg)
    return (math.cos(a), math.sin(a))


def all_nodes():
    nodes = {sid: node for sid, _, _, _, node in SURFACE}
    nodes.update({cid: node for cid, _, node in CORE})
    nodes[ORACLE] = ORACLE_NODE
    return nodes
