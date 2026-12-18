"""Traçado da cidade do mapa da campanha: terreno, bairros, setores e rede.

Só dados e geometria plana (sem Blender), para a cena (city_map_scene.py) e o
pós-processamento (build_city_map.py) lerem a mesma planta.

Chão em unidades de mundo: x para leste, y para o norte; a câmera olha do sul.
A cidade cresceu em camadas: as Docas e a bacia do porto ao sul, o canal que
desce do oeste até a bacia, a cidade velha no meio, a ferrovia e as indústrias
a leste e o planalto de AURORA ao norte, com a torre na ponta oeste.
"""

import math
from itertools import pairwise

PLATEAU_H = 3.2  # altura do planalto de AURORA
ROAD_W = 4.5  # avenidas da rede de serviço
TRENCH_OFF = ROAD_W / 2 + 0.9  # vala de cabos, na calçada à direita da avenida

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
    ((61.0, 34.5), (56.8, 46.4)),
    ((-54.0, 36.0), (-51.5, 43.0)),
]
RAMP_W = 5.0

# ------------------------------------------------------------------ setores
# (id, centro, direção u do marco em graus, raio ocupado, nó na rede de serviço)
# O marco do setor fica no referencial (u, v); a entrada fica do lado -u. O nó é
# o ponto da avenida em frente à entrada, onde o jogo desenha o marcador.
SURFACE = [
    ("vila-variaveis", (14.0, -44.0), 0.0, 18.0, (14.0, -27.0)),
    ("vale-condicoes", (36.0, -8.0), 20.0, 15.0, (21.0, -13.5)),
    ("ninho-listas", (80.0, -48.0), -40.0, 19.0, (65.0, -35.5)),
    ("montanha-loops", (88.0, 14.0), 30.0, 16.0, (71.5, 4.5)),
    ("floresta-funcoes", (82.0, 54.0), 45.0, 13.0, (71.5, 43.5)),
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


# Avenidas da rede: cada ligação segue uma rua de verdade, do nó de um setor ao
# nó do setor que ele abre. "dependency" repete client/src/lib/progression/plans.ts;
# "lead" é a pista narrativa do Bunker até AURORA.
_VALE = SURFACE[1][1]
LINKS = [
    (
        "vila-variaveis",
        "vale-condicoes",
        "dependency",
        [(14.0, -27.0), (14.0, -19.0), (21.0, -13.5)],
    ),
    (
        "vale-condicoes",
        "ninho-listas",
        "dependency",
        [
            (21.0, -13.5),
            *arc_points(_VALE, 10.5, 205.0, 315.0),
            (50.0, -19.5),
            (58.0, -27.0),
            (65.0, -35.5),
        ],
    ),
    (
        "ninho-listas",
        "montanha-loops",
        "dependency",
        [(65.0, -35.5), (68.0, -26.0), (70.0, -12.0), (71.5, 4.5)],
    ),
    (
        "montanha-loops",
        "floresta-funcoes",
        "dependency",
        [(71.5, 4.5), (72.5, 24.0), (71.5, 43.5)],
    ),
    (
        "floresta-funcoes",
        "cripta-dicionarios",
        "dependency",
        [
            (71.5, 43.5),
            (64.0, 35.5),
            (40.0, 34.0),
            (0.0, 34.5),
            (-40.0, 34.0),
            (-56.0, 35.5),
            (-63.0, 41.0),
            (-71.0, 51.5),
        ],
    ),
    (
        "cripta-dicionarios",
        "fortaleza-oop",
        "dependency",
        [(-71.0, 51.5), (-69.5, 38.0), (-66.5, 22.0)],
    ),
    (
        "fortaleza-oop",
        "bunker-excecoes",
        "dependency",
        [(-66.5, 22.0), (-64.5, 8.0), (-64.0, -4.0), (-65.5, -14.0), (-71.5, -23.5)],
    ),
]
_core_ids = [cid for cid, _, _ in CORE] + [ORACLE]
_core_nodes = [node for _, _, node in CORE] + [ORACLE_NODE]
for (a, b), (pa, pb) in zip(pairwise(_core_ids), pairwise(_core_nodes)):
    LINKS.append((a, b, "dependency", [pa, pb]))
LINKS.append(
    (
        LEAD_FROM,
        ORACLE,
        "lead",
        [
            (-71.5, -23.5),
            (-60.0, -24.0),
            (-55.0, -19.0),
            (-52.0, -6.0),
            (-50.0, 14.0),
            (-54.0, 36.0),
            (-51.5, 43.0),
            (-45.0, 53.0),
            ORACLE_NODE,
        ],
    )
)

# Outras ruas e avenidas: (largura, pontos).
ROADS = [
    # Cais norte da bacia até a rua do porto
    (4.0, [(-36.0, -20.0), (-4.0, -20.0), (14.0, -19.0)]),
    # Saída norte da rotatória até a avenida do planalto
    (4.5, [(38.6, 6.8), (39.5, 20.0), (40.0, 34.0)]),
    # Rua principal da cidade velha, em diagonal
    (4.0, [(-36.0, -20.0), (-22.0, -2.0), (-12.0, 16.0), (-10.0, 34.5)]),
    # Estrada da costa, a oeste da bacia
    (4.0, [(-44.0, -50.0), (-70.0, -52.0), (-110.0, -54.0), (-150.0, -55.0)]),
    # Avenida do canal, margem norte
    (4.0, [(-150.0, 11.0), (-120.0, 9.5), (-98.0, 5.0), (-76.0, 6.5), (-64.5, 8.0)]),
    # Avenida do planalto a leste, até a borda
    (4.5, [(71.5, 43.5), (90.0, 40.0), (150.0, 38.0)]),
    # Estrada da usina até a borda leste
    (4.0, [(96.0, -2.0), (150.0, -6.0)]),
    # Ligação da avenida do planalto à rua do arquivo
    (4.0, [(-69.5, 38.0), (-56.0, 35.5)]),
    # Estrada do norte, atrás do campus
    (4.0, [(-150.0, 96.0), (-62.0, 92.0), (60.0, 94.0), (150.0, 92.0)]),
]
# Pontes: trechos de rua que atravessam o canal.
BRIDGES = [
    ((-64.0, 2.0), (-65.0, -12.0)),
    ((-53.5, -12.0), (-51.5, -1.0)),
]

# Ferrovia: linha que entra pelo leste e termina no pátio de cargas do Ninho.
RAIL = [(150.0, -19.0), (118.0, -21.0), (96.0, -24.0), (60.0, -24.0), (50.0, -22.0)]
RAIL_YARD = ((60.0, -27.5), (98.0, -27.5))  # linha de desvio com vagões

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
        8.0,
        (15.0, 10.0),
        3.5,
        [(48.0, -29.0), (150.0, -29.0), (150.0, 36.0), (62.0, 36.0), (46.0, -2.0)],
    ),
    (
        "cidade_velha",
        "oldtown",
        -8.0,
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
        12.0,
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
        14.0,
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


def link_path(points):
    """Traçado da vala de cabos: paralela à avenida, do lado direito."""
    if len(points) < 2:
        return list(points)
    side = offset_line(points, -TRENCH_OFF)
    # As pontas ficam nos nós: a vala sai do nó e encosta na avenida.
    return [points[0], *side[1:-1], points[-1]] if len(points) > 2 else side


def all_nodes():
    nodes = {sid: node for sid, _, _, _, node in SURFACE}
    nodes.update({cid: node for cid, _, node in CORE})
    nodes[ORACLE] = ORACLE_NODE
    return nodes
