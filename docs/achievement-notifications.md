# Conquistas — Arquivo do Operador

## Diagnóstico

O aviso anterior usava `toast.custom` com o mesmo símbolo em todas as conquistas, título de 14 px e a legenda “Nova conquista”. A aparência era a de uma mensagem de aplicativo web: retângulo arredondado, sem arte individual, condição cumprida ou título obtido. A fila chamava o próximo aviso após três segundos, apesar da duração de cinco segundos; isso permitia sobreposição.

## Direção de arte

**Arquivo do Operador, emitido por AI–7.** A conquista é um registro que o módulo de suporte preserva sobre a ação do jogador. A peça visual se comporta como uma pequena placa de terminal, em continuidade com a maquinaria do Mainframe e com a voz contida de AI–7.

- Carvão esverdeado `#131c1c`, cobre `#d1b076`, verde de sinal `#a7c7b0` e texto marfim `#e5e6da`.
- Lombada técnica assimétrica, bordas retas, canto chanfrado e marcações finas de instrumento.
- Tipografia de título Barlow Condensed Semibold, hospedada no pacote. Metadados monoespaçados e texto de apoio em fonte de sistema.
- A ilustração existente de cada conquista ocupa uma janela de 88 px, com cantoneiras e um pequeno selo de registro.
- Hierarquia: origem → conquista registrada → nome → condição cumprida → título obtido → categoria e identificação real.
- Categorias e recompensas vêm do catálogo existente. O rodapé não inventa raridade, XP ou classificação.
- A entrada desloca a peça 15 px durante 360 ms; a saída leva 240 ms. `prefers-reduced-motion` elimina essas animações.

O HUD ocupa 464 px no canto inferior esquerdo, com área segura de 28 px. O centro da tela permanece livre e a posição evita o canto inferior direito normalmente usado pela sobreposição da Steam. Em telas estreitas, a peça se adapta à largura e reserva espaço inferior para controles.

## Estrutura técnica

| Arquivo                                                                 | Responsabilidade                                                                            |
| ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| `client/src/components/achievement-notifications/AchievementRecord.tsx` | Componente de apresentação: recebe dados e renderiza a placa.                               |
| `achievement-record.css`                                                | Layout, tokens de cor, tipografia, animação e adaptação de largura.                         |
| `presentation.ts`                                                       | Textos PT/EN e referência visual derivada do ID real.                                       |
| `AchievementNotifications.tsx`                                          | Assinatura React via `useSyncExternalStore`, localização, áudio, foco e visibilidade.       |
| `client/src/lib/achievement-notifications.ts`                           | Fila FIFO com uma peça ativa, tempo restante e motivos independentes de pausa.              |
| `client/src/contexts/GameContext.tsx`                                   | Continua decidindo desbloqueios e persistência; encaminha as conquistas para a fila visual. |

A fila mantém cada aviso por oito segundos e aguarda a saída antes de apresentar o seguinte. Hover, foco e aba oculta pausam a leitura. Se mouse e teclado estiverem sobre o aviso, sair com o mouse não cancela a pausa do teclado. A limpeza da sessão cancela timers e pendências. O som existente acompanha a apresentação de cada registro e respeita as configurações de áudio do jogo.

Não há captura global de Escape, mudança de foco automática ou escrita no save pelo componente visual. O leitor de tela recebe um anúncio `polite`; dispensar o aviso é uma ação separada do jogo. As chamadas para desbloquear conquistas na Steam continuam no fluxo original.

## Exemplo prático

Ao completar o primeiro desafio, `GameContext` identifica `first_query` e preserva o desbloqueio existente. A fila recebe o objeto da conquista. A placa mostra a arte de `first_query.webp`, “Primeiro Script”, a condição “Complete seu primeiro desafio Python” e o título “Aprendiz do Core”. Se outra conquista surgir, ela aguarda a anterior; “02 na fila” representa duas conquistas reais pendentes.

## Inspeção e validação

Com `npm run dev`, abra `/achievement-preview.html`. É uma bancada isolada que usa os componentes reais sobre o cenário do Mainframe; não é uma nova tela da campanha e não altera conquistas ou progresso. O aviso fica pausado para inspeção até selecionar “Reproduzir temporização”. A página de prévia não é um ponto de entrada do build de produção.

Verificações executadas: TypeScript, build de produção e 57 testes dos arquivos `achievement-notifications`, `achievements` e `platform-steam-achievements`. A inspeção em Chrome headless conferiu fila real, tradução PT/EN, fonte local, foco por teclado, movimento reduzido e limites em 1920×1080, 1366×768 e 360×740. Não houve erros de JavaScript nem requisições externas durante a prévia.

Capturas da bancada, não de uma partida:

- [1920×1080 — Primeiro Script](screenshots/achievement-record-1920.png)
- [1366×768 — título longo em inglês](screenshots/achievement-record-1366-en.png)
- [1366×768 — próxima conquista na fila](screenshots/achievement-record-queue-1366.png)
- [360×740 — adaptação e foco pelo teclado](screenshots/achievement-record-360.png)

Fonte: [Barlow Condensed, catálogo Google Fonts](https://github.com/google/fonts/tree/main/ofl/barlowcondensed), distribuída com a licença SIL Open Font License em `client/public/fonts/BarlowCondensed-OFL.txt`.
