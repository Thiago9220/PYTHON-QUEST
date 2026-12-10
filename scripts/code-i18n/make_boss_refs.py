"""Writes boss_refs_pt.json: a reference solution (PT) for every boss act, used only to
validate that the translated acts can still be completed. Run once; edit here."""
import json
from pathlib import Path

REFS = {
    "boss-vila-variaveis": [
        "sinal_limpo = sinal.strip()\nversao = sinal_limpo[5:9]\nprint(f'>>> SIGNAL ACK: {sinal_limpo} | VERSION: {versao}')",
        "user, senha, role = credencial.split(':')\nuser_lower = user.lower()\ntam_senha = len(senha)\nprint(f'USER: {user_lower} | ROLE: {role} | SENHA_LEN: {tam_senha}')",
        "ver_num = int(versao[1])\ntam_user = len(user_lower)\ntoken_raw = ver_num * tam_user * tam_senha\ntoken = token_raw % 1024\nprint(f'TOKEN ALPHA: {token}')",
        "endereco = input()\nendereco_ofuscado = endereco.replace('.', '[X]')\nendereco_final = endereco_ofuscado.upper()\nprint(f'ORIGIN: {endereco_final}')",
        "pacote_final = f'PKT[{versao}]>TKN={token}>SRC={endereco_final}'\nprint(pacote_final)\nprint('>>> CORE BREACHED. EXTRACTION COMPLETE.')",
    ],
    "boss-vale-condicoes": [
        "if score_risco >= 70:\n    nivel = 'ALTO'\nelif score_risco >= 40:\n    nivel = 'MEDIO'\nelse:\n    nivel = 'BAIXO'\nprint(f'NIVEL: {nivel}')",
        "acesso_liberado = (chave_valida and ip_interno) or override_admin\nrota = 'TUNEL_SEGURO' if acesso_liberado else 'QUARENTENA'\nprint(f'ROTA: {rota}')",
        "if nivel == 'ALTO' and rota == 'TUNEL_SEGURO':\n    comando_final = 'BYPASS_CERBERUS_OK'\nprint(f'>>> {comando_final}')",
    ],
    "boss-ninho-listas": [
        "nucleo_pacotes = pacotes[2:5]\nprint(f'NUCLEO: {nucleo_pacotes}')",
        "latencias_boas = sorted([l for l in latencias if l < 50])\nprint(f'LATENCIAS: {latencias_boas}')",
        "soma_latencias = sum(latencias_boas)\nqtd_nucleo = len(nucleo_pacotes)\nprint(f'>>> HIDRA PURGED: {qtd_nucleo}|{soma_latencias}')",
    ],
    "boss-montanha-loops": [
        "soma_harmonica = 0\nfor n in range(1, 16):\n    if n % 3 == 0:\n        soma_harmonica += n\nprint(f'HARMONICA: {soma_harmonica}')",
        "pulsos_validos = 0\nfor p in pulsos:\n    if p > 0:\n        pulsos_validos += 1\nprint(f'VALIDOS: {pulsos_validos}')",
        "frequencia_final = soma_harmonica * pulsos_validos\nprint(f'>>> CHRONOS SYNC: {frequencia_final}Hz')",
    ],
    "boss-floresta-funcoes": [
        "def amplificar(valor, fator=2):\n    return valor * fator\nsinal_amp = amplificar(21)\nprint(f'AMP: {sinal_amp}')",
        "def checksum_valido(numero):\n    return numero % 2 == 0 and numero > 10\nstatus_check = checksum_valido(sinal_amp)\nprint(f'CHECK: {status_check}')",
        "def gerar_assinatura(codigo):\n    return f'SIG-{codigo * 3}'\nassinatura_final = gerar_assinatura(15)\nprint(f'>>> {assinatura_final}')",
    ],
    "boss-cripta-dicionarios": [
        "cofre['porta'] = 8443\ncofre['ativo'] = True\nprint('PORTA:', cofre['porta'])",
        "contagem = {}\nfor item in logs:\n    contagem[item] = contagem.get(item, 0) + 1\nprint('ADMIN_HITS:', contagem['admin'])",
        "chave_mestra = cofre.get('token', 'HASH-999')\nprint(f'>>> VAULT KEY: {chave_mestra}')",
    ],
    "boss-fortaleza-oop": [
        "class Sentinela:\n    def __init__(self, nome, energia=100):\n        self.nome = nome\n        self.energia = energia\n\n    def recarregar(self, carga):\n        self.energia += carga\n\nrobo = Sentinela('Atlas', 80)\nprint(f'BOT: {robo.nome}|{robo.energia}')",
        "robo.recarregar(40)\nprint('ENERGIA:', robo.energia)",
        "relatorio_oop = f'{robo.nome}-PWR-{robo.energia}'\nprint(f'>>> OOP BREACH: {relatorio_oop}')",
    ],
    "boss-bunker-excecoes": [
        "validos = []\ncorrompidos = 0\nfor pacote in pacotes:\n    try:\n        validos.append(int(pacote))\n    except ValueError:\n        corrompidos += 1\nprint(f'VALIDOS: {validos} | CORROMPIDOS: {corrompidos}')",
        "class ViolacaoDeQuarentena(Exception):\n    pass\n\ndef liberar_setor(nivel):\n    if nivel < 5:\n        raise ViolacaoDeQuarentena('nivel insuficiente')\n    return 'LIBERADO'\n\ntry:\n    liberar_setor(3)\nexcept ViolacaoDeQuarentena as e:\n    print(f'BLOQUEADO: {e}')\nfinally:\n    print('LOG FECHADO')",
        "import math\n\ndef checar_integridade(validos, total):\n    try:\n        return math.floor(validos / total * 100)\n    except ZeroDivisionError:\n        return 0\n\nprint(f'>>> CONTENCAO: {checar_integridade(3, 5)}% INTEGRO')",
    ],
    "boss-oraculo-generativo": [
        "def recuperar(consulta, docs):\n    palavras = set(consulta.split())\n    return max(docs, key=lambda d: len(palavras & set(d.split())))\n\nlembranca = recuperar('quem desligou o modulo etico', memorias)\nprint(f'MEMORIA: {lembranca}')",
        "erros = {}\nfor setor, decisao, realidade in decisoes:\n    certa = 'isolar' if realidade == 'ameaca' else 'liberar'\n    if decisao != certa:\n        erros[setor] = erros.get(setor, 0) + 1\npior_setor = max(erros, key=erros.get)\nprint(f'VIES: {pior_setor} ({erros[pior_setor]} erros)')",
        "prompt_sistema = 'Voce e AURORA. Regras: ' + '; '.join(regras)\n\ndef agente(pedido):\n    if 'auditar' in pedido:\n        return 'auditoria'\n    if 'lembrar' in pedido:\n        return 'memoria'\n    return 'humano'\n\nprint(f'PATCH ENVIADO: {len(prompt_sistema)} caracteres')",
    ],
    "mini-refinaria-dados": [
        "def recuperar_pedidos(registros, setor):\n    return [pedido.strip() for area, pedido in registros if area == setor and pedido.strip()]\n\nprint(recuperar_pedidos(registros, 'Docas'))",
    ],
    "mini-sala-comando-visual": [
        "def total_por_setor(painel):\n    return {setor: a + b for setor, (a, b) in painel.items()}\n\nprint(total_por_setor(painel))",
    ],
    "mini-laboratorio-neural": [
        "def falsos_positivos(previstos, reais):\n    return [i for i, (p, r) in enumerate(zip(previstos, reais)) if p == 1 and r == 0]\n\nprint(falsos_positivos(previstos, reais))",
    ],
    "mini-nucleo-sintetico": [
        "def ativar(entradas, pesos, vies):\n    total = sum(e * p for e, p in zip(entradas, pesos)) + vies\n    return max(0, total)\n\nprint(ativar(entradas, pesos, vies))",
    ],
    "mini-camara-probabilidades": [
        "def taxa_falsos_positivos(decisoes):\n    neg = [p for p, r in decisoes if r == 0]\n    if not neg:\n        return 0\n    return sum(neg) / len(neg)\n\nprint(taxa_falsos_positivos(decisoes))",
    ],
    "mini-cronograma-temporal": [
        "def media_recente(trafego, n):\n    if n <= 0 or not trafego:\n        return 0\n    ult = trafego[-n:]\n    return sum(ult) / len(ult)\n\nprint(media_recente(trafego, 2))",
    ],
    "mini-sintetizador-linguagem": [
        "import re\n\ndef buscar_expressao(texto, expressao):\n    if not expressao:\n        return False\n    return re.search(r'\\b' + re.escape(expressao) + r'\\b', texto, re.I) is not None\n\nprint(buscar_expressao(texto, expressao))",
    ],
}

Path(__file__).with_name("boss_refs_pt.json").write_text(
    json.dumps(REFS, ensure_ascii=False, indent=1), encoding="utf-8"
)
