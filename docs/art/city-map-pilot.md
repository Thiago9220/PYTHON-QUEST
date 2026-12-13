# Piloto de arte do mapa territorial

[Comparação de modelos e vistas do painel](../screenshots/city-pilot-comparison.jpg) · [Antes e depois na interface](../screenshots/city-pilot-interface.jpg)

O diagnóstico partiu da cena existente e das imagens do Terminal Alpha, do Nó de Roteamento e das Docas. Vistos de cima, Alpha e Nó dependiam de mastros de treliça semelhantes. No cais, dois guindastes com a mesma posição de lança e um casco retangular achatavam a leitura das operações. Os painéis mostravam interiores com cabos de cobre e luzes intensas, enquanto os exteriores pouco sinalizavam onde esses equipamentos ficavam.

| Área | Elementos que identificam a função | Referência visual |
| --- | --- | --- |
| Terminal Alpha | Estação de rádio reaproveitada em tijolo, lanternim, vidro fosco, antena parabólica e conduítes externos. Um gerador de contingência alimenta o acesso à estação. | [Antena de Goonhilly no arquivo fotográfico Morrab](https://photoarchive.morrablibrary.org.uk/items/show/8408) |
| Nó de Roteamento | Núcleo octogonal de concreto, sala de relés envidraçada e três ramais elevados de cobre até subestações baixas. | [Sala de comutação de Battersea Power Station, Historic England](https://historicengland.org.uk/listing/the-list/list-entry/1357620?section=overview) |
| Docas | Guindastes com lanças em posições distintas, cargueiro com proa e cabos de amarração, trilhos, armazéns com coberturas e docas de carga, sinalização D-04. | [Infraestrutura portuária histórica, Historic England](https://historicengland.org.uk/images-books/publications/dlsg-maritime-naval-buildings/heag114-maritime-and-naval-lsg/#page=10) |

As referências orientam a forma e a função. Os modelos, letreiros e shaders foram construídos na cena do projeto. Concreto manchado, aço escurecido, tinta verde gasta, cobre com pátina, vidro fosco, tijolos e asfalto são materiais compartilhados. O desgaste em coordenadas de mundo aparece como escorrimento vertical nas fachadas e manchas mais espaçadas nos pisos. A cena conserva a luz de fim de tarde e recebe pontos localizados de luz quente e fria junto de acessos, vidros e ramais.

## Como a cena chega ao jogo

1. [A cena Blender](../../scripts/city_map_scene.py) instancia malhas compartilhadas para pilares, vigas e equipamentos. O Eevee grava as versões com iluminação de contingência e de operação, mais um passe de identificação de setores. Duas câmeras locais usam a própria geometria para as vistas editoriais. `python scripts/build_city_map.py --save-blend` também grava uma cena editável no diretório de renders crus.
2. [O pós-processamento](../../scripts/build_city_map.py) converte os renders em WebP, gera máscaras PNG e exporta [as posições e os trechos ocluídos da rede](../../client/src/lib/cityMap.json). Os 16 pontos dos marcadores da planta foram preservados. As luzes dos dois mastros e a oclusão de um trecho acompanham os novos volumes.
3. [O mapa React](../../client/src/components/CityMap.tsx) combina o render de operação e a máscara de cada setor conforme o progresso. O [painel](../../client/src/pages/WorldMap.tsx) lê objetivo, evidência e habilidades do sistema de missões, e mantém a ação no rodapé em desktop. [A sinalização compacta](../../client/src/components/CityMap.css) mostra o símbolo de setores desconhecidos e expande o nome e o código com foco ou seleção. Em telas estreitas, rádio e legenda ficam fora da área clicável do mapa.

Por exemplo, ao abrir o mapa após restaurar Alpha, a máscara de `vila-variaveis` revela a camada de operação da estação. Ao selecionar seu marcador, o painel mostra o resultado do D-04 e a mesma estação da cidade em vista próxima. O Nó tem sua própria máscara e continua com a iluminação correspondente ao seu progresso.

Os arquivos de imagem gerados ficam em [`client/public/assets/images/map`](../../client/public/assets/images/map), incluindo as duas imagens gerais, as duas vistas do painel e as máscaras. As imagens originais continuam disponíveis nas outras telas da campanha.

## Medições locais

| Medida | Antes | Depois |
| --- | ---: | ---: |
| Duas camadas do mapa e 16 máscaras, renderizadas no mesmo pipeline | 896 KiB | 924 KiB |
| WebPs novos das vistas do painel | — | 136 KiB no total |
| Cena offline no Blender 5.2.3, 2880 × 1620 e 64 amostras | 33,0 s | 32,2 s, incluindo as duas vistas locais |
| Mediana do clique até decodificação e apresentação, Chrome local com cache HTTP desativado | 276 ms / 160 ms | 196 ms / 202 ms |
| P95 dos intervalos entre quadros durante a exibição do mapa | 5,6 ms | 5,6 ms |

Cada rodada do Chrome mediu cinco entradas no mapa com o mesmo progresso simulado, Terminal Alpha restaurado e Nó em investigação. Para os quadros, foram coletados 90 intervalos de `requestAnimationFrame` por entrada a 1920 × 1080. Na verificação adicional do layout responsivo, a mediana de entrada ficou em 260 ms e o P95 de quadro em 5,6 ms. Os dados descrevem esta máquina em Chrome headless, sem extrapolação para FPS no Electron ou em hardware de entrada.

## Limites do piloto

O restante da cidade continua com a direção de arte anterior. A câmera geral continua ortográfica e as duas câmeras locais são usadas na etapa de render. As posições das lanças contam a história das Docas com geometria estática. O movimento durante a campanha vem dos pulsos e fluxos da própria rede, vinculados aos estados de operação.
