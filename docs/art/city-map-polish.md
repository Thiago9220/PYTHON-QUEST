# Acabamento gráfico do mapa territorial

[Estudos A, B e C](../screenshots/city-polish-lighting-studies.jpg) · [Antes e depois em resolução de produção](../screenshots/city-polish-before-after.jpg)

O mapa já distinguia a estação de rádio, os guindastes e os três ramais do Nó. O acabamento anterior ainda deixava o asfalto escuro na contingência, as cargas parecidas com blocos de cor e as sombras do sol com bordas muito duras. A proposta **Stylized Industrial Diorama** usa as formas existentes como base e dá identidade às superfícies, às zonas de serviço e à iluminação de cada equipamento.

## Comparação das propostas

| Proposta | Identidade e legibilidade | Mediana de luma, contingência / operação | Eevee offline | Camadas do mapa e máscaras |
| --- | --- | ---: | ---: | ---: |
| A · Industrial diurna | Céu encoberto e pavimento claro. A central e o cais são fáceis de ler. As luminárias de tarefa competem com o ambiente claro. | 73,3 / 82,9 | 35,6 s | 384 KiB |
| **B · Entardecer industrial** | Luz baixa recorta o cobre e os guindastes. As sombras frias deixam o asfalto legível e as lâmpadas quentes marcam as áreas em uso. | **61,7 / 70,6** | **33,5 s** | 385 KiB |
| C · Noturna atmosférica | A energia restaurada ganha protagonismo na rotatória e no cais. O contraste com a cidade vizinha é forte, e o estado bloqueado perde leitura de acesso e equipamentos. | 25,9 / 34,6 | 32,0 s | 373 KiB |

As três propostas foram renderizadas com o mesmo enquadramento a 1440 × 810, 16 amostras e os mesmos dois estados de iluminação. A luma é a mediana da intensidade sRGB ponderada (0–255) no mesmo recorte das Docas e do Nó. O tempo mede a passagem da proposta no Blender, incluindo cena, dois estados, vistas de painel e passe de IDs. O custo adicional da base original usada na mesclagem é comum ao processo. A diferença de tamanho dos WebPs reflete o conteúdo da imagem.

**Escolha do piloto.** A proposta B conserva melhor a continuidade com a cidade adjacente. Na camada de contingência, a mediana de luma subiu de 54,3 no original para 61,7 no estudo B. Durante a restauração, a hierarquia passa para o portão, as bancadas e os relés. A versão de produção incluiu um passe final de tinta e corrugação na chapa dos contêineres.

## O que foi construído

- **Docas.** A pintura do corredor de carga segue os trilhos do cais. Uma barreira protege o remendo de concreto e peças sobressalentes ficam junto à oficina. Exaustores e caixas de serviço reutilizam as malhas existentes. As chapas dos contêineres ganham nervuras e perfis escuros nas bordas por material.
- **Nó de Roteamento.** A galeria com escada e guarda-corpo torna o acesso de manutenção visível. Dois abrigos dos ramais recebem exaustão externa. As subestações, o núcleo e a rotatória conservam suas silhuetas.
- **Materiais e luz.** Cobre com pátina, tinta envelhecida, aço escovado e asfalto recebem rugosidade variável. O vidro conserva emissão moderada e a água tem brilho quebrado pela rugosidade. A passagem Eevee usa sombras direcionais com jitter e Fast GI em meia resolução para luz indireta e oclusão de contato em espaço de tela. O halo no pós-processamento fica concentrado nos pontos mais claros. [Configurações de luz do Eevee](https://docs.blender.org/manual/en/4.5/render/eevee/light_settings.html) · [Fast GI no Eevee](https://docs.blender.org/UATEST/manual/en/4.5/render/eevee/render_settings/raytracing.html)
- **Interface.** Legenda mais opaca e textos pequenos mais claros. O atalho Dev Mode ocupa a barra superior do mapa em desenvolvimento. O build comercial exclui o painel e desativa a flag de debug ao hidratar um save.

## Arquivos e processo

| Arquivo | Responsabilidade |
| --- | --- |
| [`scripts/city_map_scene.py`](../../scripts/city_map_scene.py) | Presets A/B/C, materiais compartilhados, módulos de ventilação, manutenção do Nó e finalização do render. |
| [`scripts/build_city_map.py`](../../scripts/build_city_map.py) | Render da base, união suave das máscaras do piloto com a água junto ao cais, composição e WebPs. |
| [`client/public/assets/images/map`](../../client/public/assets/images/map) | `city_dark.webp`, `city_lit.webp`, `terminal_alpha_detail.webp`, `routing_node_detail.webp`, `masks/vila-variaveis.png` e `masks/vale-condicoes.png`. |
| [`CityMap.css`](../../client/src/components/CityMap.css) e [`WorldMap.tsx`](../../client/src/pages/WorldMap.tsx) | Legenda, contraste dos textos e encaixe do Dev Mode na barra. |
| [`App.tsx`](../../client/src/App.tsx), [`DevPanel.tsx`](../../client/src/components/DevPanel.tsx) e [`gameReducer.ts`](../../client/src/contexts/gameReducer.ts) | Posicionamento do painel local e tratamento da flag legada no build comercial. |

Para repetir os estudos em diretórios separados:

```powershell
foreach ($look in 'day', 'dusk', 'night') {
  python scripts/build_city_map.py --fast --look $look --out "dist/art/$look/map" --layout "dist/art/$look/layout.json" --raw "dist/art/$look/raw"
}
```

O build padrão do mapa usa B. O React continua usando os WebPs e as máscaras existentes para aplicar o estado de energia de cada setor. Um jogador que ainda investiga o bloqueio vê a luz de contingência no portão e os ramais do Nó discretos. Quando o setor é restaurado, a máscara revela os reflexos e as luzes de tarefa correspondentes.

## Produção

Em 2880 × 1620 e 64 amostras, o Blender 5.2.3 levou 35,0 s para gerar a cena anterior. O passe B final levou 39,9 s. Com a base necessária para limitar o acabamento ao piloto, foram 72,7 s de Blender antes do pós-processamento. Esse custo ocorre na geração dos assets.

As duas camadas gerais e 16 máscaras cresceram de 924 para 942 KiB. Os dois WebPs do painel continuam com cerca de 136 KiB somados. Os 16 marcadores, as 15 ligações, seus traçados e as posições dos sinais foram conferidos contra a planta anterior. Os recortes recalculados que mudaram foram os do Terminal Alpha e do Nó de Roteamento.

| Chrome local, 1920 × 1080 | Antes | Depois |
| --- | ---: | ---: |
| Mediana do clique até decodificação e apresentação do mapa | 218 ms | 221 ms |
| Mediana dos intervalos entre quadros | 5,6 ms | 5,6 ms |
| P95 dos intervalos entre quadros | 5,7 ms | 5,6 ms |

Foram cinco entradas por versão, com cache HTTP desativado, usando o mesmo save simulado. Cada entrada teve 90 intervalos de `requestAnimationFrame` coletados. Esses números medem Chromium headless na estação de trabalho. Também foram verificados mouse, teclado, CTA em 1366 × 768, texto em inglês a 3440 px de largura e leitura do mapa a 390 px. O build comercial foi aberto com o antigo valor de debug ativo no armazenamento local, e o Nó permaneceu bloqueado no save de início de campanha.

## Limites do piloto

A composição mescla as áreas do piloto com o render anterior dos bairros adjacentes. As propostas são de produção de arte e ficam fora da interface comercial. A câmera e os marcadores continuam na planta existente. A água e a maquinaria são elementos renderizados previamente. Em tempo de jogo, a animação continua nos sinais e fluxos da rede, vinculados ao progresso. A oclusão e os reflexos de espaço de tela dependem das superfícies visíveis em cada câmera.
