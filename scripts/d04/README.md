# Trailer D-04

Os dois cortes da loja ficam em `steam-store-kit/trailer/`. Cada MP4 tem 42 segundos, 1.260 quadros a 30 fps e áudio estéreo. A miniatura comum é o quadro das Docas e do centro da cidade em 10,30 s. A montagem usa a versão Steam com progresso simulado em perfis temporários. As cenas de código e os resultados vêm da execução do jogo.

## Linha do tempo

| Tempo | Imagem e som |
| --- | --- |
| 0–4 s | Câmera nas Docas, portão D-04 bloqueado e chamado de Lia |
| 4–10 s | Mapa, primeira linha de Python e sinal confirmado |
| 10–14,5 s | Voo sobre a cidade e rede restaurada |
| 14,5–19 s | Criação de uma tabela com pandas |
| 19–24 s | Simuladores de Git, Docker e Redes |
| 24–30 s | Minichefe da Refinaria e recuperação dos pedidos |
| 30–36 s | Farol, interrupção da música e transmissão de AURORA |
| 36–42 s | Pergunta sobre o portão, marca e lista de desejos |

## Como refazer

Use a raiz do projeto no Windows, com as dependências do cliente, Chrome, Python 3.10 ou superior, Playwright, Pillow, NumPy, SciPy, Blender 5.2 e FFmpeg com FFprobe. Os intermediários ficam em `dist/d04`. O arquivo de áudio usa a faixa do jogo `client/public/music/chefe.mp3`.

```powershell
Push-Location client
node node_modules/vite/bin/vite.js build --mode steam --outDir ../dist/d04/game
Pop-Location
python -B scripts/d04/record.py pt
python -B scripts/d04/record.py en
& 'C:/Program Files/Blender Foundation/Blender 5.2/blender.exe' -b --factory-startup --python-exit-code 1 -P scripts/d04/camera.py
python -B scripts/d04/mix.py
python -B scripts/d04/edit.py pt --preview
python -B scripts/d04/edit.py en --preview
python -B scripts/d04/edit.py pt
python -B scripts/d04/edit.py en
python -B scripts/d04/verify.py
```

Para refilmar só a primeira missão em português, rode `python -B scripts/d04/record.py pt first`. As capturas dependem do tempo real do navegador. Confira os resultados da execução e os textos em `dist/d04/hd-pt` e `dist/d04/hd-en` antes da exportação. Se alterar os movimentos de câmera, use um novo diretório de saída no Blender ou arquive a pasta `dist/d04/flight` antes de renderizar. O script reaproveita os quadros que já existem.

## Exemplo de edição

A função `compose(n)` em `edit.py` divide o índice do quadro pela taxa de quadros para calcular o instante do vídeo. No quadro 240, `240 / 30 = 8`. Nesse ponto, o corte troca o editor pela resposta do terminal. Em `mix.py`, o impacto está no mesmo segundo e o rádio entra em 8,06 s. Mover o corte exige ajustar os dois tempos.

