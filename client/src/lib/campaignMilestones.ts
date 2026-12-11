import type { AppLanguage } from "@/contexts/LanguageContext";

type MilestoneText = {
  objective: string;
  title: string;
  reply: string;
};

export type CampaignMilestone = {
  challengeId: string;
  speaker: string;
  text: Record<AppLanguage, MilestoneText>;
};

type MilestoneLine = [objective: string, title: string, reply: string];

function milestone(challengeId: string, speaker: string, pt: MilestoneLine, en: MilestoneLine): CampaignMilestone {
  const copy = ([objective, title, reply]: MilestoneLine): MilestoneText => ({ objective, title, reply });
  return { challengeId, speaker, text: { pt: copy(pt), en: copy(en) } };
}

export const CAMPAIGN_MILESTONES: Record<string, readonly CampaignMilestone[]> = {
  "vila-variaveis": [
    milestone("py-01", "Lia",
      [
        "Restabeleça o rádio das Docas. Preciso saber se você me ouve daqui.",
        "Comunicação restabelecida",
        "Finalmente. O leitor aceitou meu crachá, mas a cancela continua fechada. Vou procurar o número do portão.",
      ],
      [
        "Restore the Docks radio. I need to know if you can hear me from here.",
        "Communications restored",
        "Finally. The reader took my badge, but the barrier is still down. I'll look for the gate number.",
      ],
    ),
    milestone("py-02", "Lia",
      [
        "Registre o código da placa para acharmos este portão nos registros da cidade.",
        "Portão D-04 identificado",
        "D-04, isso. A enfermaria já contou com essa entrega. Guarde o número. Quero saber quem mandou fechar a cancela.",
      ],
      [
        "Record the number on the plate so we can find this gate in the city logs.",
        "Gate D-04 identified",
        "D-04, that's it. The clinic is counting on this delivery. Keep that number. I want to know who ordered the barrier down.",
      ],
    ),
    milestone("py-08", "AI-7",
      [
        "Converta a leitura bruta do terminal para que ela possa ser comparada com as próximas.",
        "Leitura do terminal recuperada",
        "Agora posso comparar as leituras. Vou guardar a original também. A última atualização apagou valores que pareciam inválidos.",
      ],
      [
        "Convert the terminal's raw reading so it can be compared with later ones.",
        "Terminal reading recovered",
        "Now I can compare the readings. I'll keep the original too. The last update erased values it thought were invalid.",
      ],
    ),
    milestone("py-14", "Lia",
      [
        "Ajuste a precisão do visor de carga para que eu possa anotar a leitura antes de trocar a bateria.",
        "Leitura de carga registrada",
        "Anotei a leitura no verso do recibo. Quando a bateria voltar, vamos ter como conferir se o visor começou do zero.",
      ],
      [
        "Adjust the load display's precision so I can jot down the reading before I swap the battery.",
        "Load reading recorded",
        "I wrote the reading on the back of the receipt. When the battery's back, we'll know whether the display started at zero.",
      ],
    ),
    milestone("py-20", "AI-7",
      [
        "Separe o cabeçalho da amostra para sabermos o que procurar nos próximos registros.",
        "Cabeçalho de referência isolado",
        "Guardei o cabeçalho à parte. Quando o Nó de Roteamento responder, vamos poder conferir de onde partiu a mensagem.",
      ],
      [
        "Isolate the sample header so we know what to look for in later records.",
        "Reference header isolated",
        "I filed the header separately. When the Routing Node answers, we'll be able to check where the message came from.",
      ],
    ),
    milestone("py-27", "Lia",
      [
        "Limpe a cópia do registro antes que eu mande a transcrição pelo rádio.",
        "Cópia do registro legível",
        "A cópia chegou inteira. Vou ficar perto do portão. Procure o Nó de Roteamento quando abrir a rota. A ordem do D-04 passou por lá.",
      ],
      [
        "Clean up the copy of the log before I relay the transcript over the radio.",
        "Log copy readable",
        "The whole copy came through. I'll stay by the gate. Look for the Routing Node when the route opens. The D-04 order passed through it.",
      ],
    ),
  ],
  "vale-condicoes": [
    milestone("py-cond-06", "Proxy-01, Validador de Pacotes",
      [
        "Confira a regra invertida numa cópia antes de confiar na sinalização do nó.",
        "Regra invertida localizada",
        "A cópia reproduziu a falha. Agora temos um caso para estudar quando dois leitores discordarem sobre o mesmo crachá.",
      ],
      [
        "Check the inverted rule on a copy before trusting the node's signal.",
        "Inverted rule located",
        "The copy reproduced the fault. Now we have a case to study when two readers disagree about the same badge.",
      ],
    ),
    milestone("py-cond-13", "Lia",
      [
        "Corrija a regra do D-04 para liberar a entrega médica e barrar crachás sem registro.",
        "Portão D-04 aberto",
        "Passei. A insulina já está na geladeira da enfermaria. A enfermeira me mostrou três pedidos antigos que nunca saíram da fila. Procure a fila original no Ninho das Listas.",
      ],
      [
        "Repair the D-04 rule so the medical delivery goes through and unregistered badges are stopped.",
        "Gate D-04 open",
        "I'm through. The insulin is in the clinic fridge. The nurse showed me three older requests that never left the queue. Look for the original queue in the List Nest.",
      ],
    ),
    milestone("py-cond-20", "Proxy-01, Validador de Pacotes",
      [
        "Normalize os comandos do nó para comparar registros produzidos por leitores diferentes.",
        "Comandos do nó padronizados",
        "Agora os dois leitores usam o mesmo formato na cópia de auditoria. A grafia já não esconde as mensagens que precisamos comparar.",
      ],
      [
        "Normalize the node commands so records from different readers can be compared.",
        "Node commands standardized",
        "Both readers now use the same format in the audit copy. Spelling differences can no longer hide the messages we need to compare.",
      ],
    ),
    milestone("py-cond-26", "AI-7",
      [
        "Capture a leitura no momento da verificação para que o valor usado na decisão fique registrado.",
        "Leitura da decisão registrada",
        "Agora conseguimos guardar o valor que acionou a regra. Vou anexá-lo ao relatório, junto do resultado que apareceu no painel.",
      ],
      [
        "Capture the reading as it is checked so we have a record of the value used in the decision.",
        "Decision reading recorded",
        "We can now keep the value that triggered the rule. I'll attach it to the report beside the decision shown on the panel.",
      ],
    ),
  ],
  "ninho-listas": [
    milestone("li-06", "Lia",
      [
        "Descubra por que o pedido que chega à frente da fila continua sem sair.",
        "Pedido retirado da fila",
        "A baia acabou de receber a ordem que faltava. Vou guardar a fila antiga. Quero saber quantas entregas ficaram paradas antes da nossa.",
      ],
      [
        "Find out why the request at the front of the queue never leaves it.",
        "Request moved through the queue",
        "The loading bay just got the missing order. I'll keep the old queue. I want to know how many deliveries stalled before ours.",
      ],
    ),
    milestone("li-13", "AI-7",
      [
        "Restaure a posição de uma entrada na cópia da fila para reconstruir a ordem dos pedidos.",
        "Posição do pedido recuperada",
        "Agora conhecemos a posição original de uma das entradas. Isso ajuda a separar o que a fila recebeu do que alguém moveu depois.",
      ],
      [
        "Restore an entry's position in the queue copy to reconstruct the request order.",
        "Request position recovered",
        "We know where one entry originally stood. That helps separate what the queue received from what someone moved later.",
      ],
    ),
    milestone("li-20", "Lia",
      [
        "Organize as prioridades no relatório para que a enfermaria possa conferir a ordem de atendimento.",
        "Ordem de atendimento comparável",
        "Consegui colocar o nosso caderno ao lado do relatório. Vou marcar os casos em que a ordem bate e os que precisam ser conferidos.",
      ],
      [
        "Sort the priorities in the report so the clinic can check the service order.",
        "Service order ready to compare",
        "I put our notebook beside the report. I'll mark where the order matches and where someone needs to check it.",
      ],
    ),
    milestone("li-25", "AI-7",
      [
        "Crie uma cópia independente da lista para preservar a amostra que a Lia trouxe.",
        "Cópia da fila preservada",
        "A amostra da Lia ficou separada da cópia de trabalho. Podemos continuar as verificações sem perder a ordem em que ela recebeu os pedidos.",
      ],
      [
        "Make an independent copy of the list to preserve the sample Lia brought.",
        "Queue copy preserved",
        "Lia's sample is now separate from the working copy. We can keep checking without losing the order she received the requests in.",
      ],
    ),
  ],
  "montanha-loops": [
    milestone("py-loop-06", "Iter-8, Autômato de Ciclos",
      [
        "Separe as leituras válidas dos espaços vazios da varredura.",
        "Leituras válidas separadas",
        "Terminei uma volta. Agora consigo distinguir cada leitura dos pontos em que a varredura ficou sem resposta.",
      ],
      [
        "Separate valid readings from empty entries in the sweep.",
        "Valid readings separated",
        "I finished a pass. Now I can distinguish each reading from points where the sweep got no answer.",
      ],
    ),
    milestone("py-loop-13", "Iter-8, Autômato de Ciclos",
      [
        "Alinhe as duas sequências de leituras para comparar a mesma posição em cada uma.",
        "Leituras alinhadas",
        "Coloquei os dois registros lado a lado. Se um ponto divergir de novo, vou conseguir localizar a mesma passagem nas duas listas.",
      ],
      [
        "Align the two sets of readings so the same positions can be compared.",
        "Readings aligned",
        "I put the two logs side by side. If a point differs again, I can find the matching pass in both lists.",
      ],
    ),
    milestone("py-loop-19", "Lia",
      [
        "Leia a varredura e descubra em que momento ela abandona a checagem dos portões.",
        "Falha na varredura localizada",
        "Agora sei quando a checagem para. Vou avisar a equipe para olhar os portões que ficaram depois desse ponto.",
      ],
      [
        "Read the sweep and find where it stops checking the gates.",
        "Sweep failure located",
        "Now I know where the check stops. I'll ask the crew to inspect the gates that came after that point.",
      ],
    ),
    milestone("py-loop-27", "AI-7",
      [
        "Catalogue as leituras para que a equipe possa consultar cada ponto da próxima varredura.",
        "Pontos da varredura catalogados",
        "O catálogo ficou pronto. No próximo ciclo, quero conferir quais pontos recebem a mesma ordem mesmo quando as leituras mudam.",
      ],
      [
        "Catalogue the readings so the crew can look up each point on the next sweep.",
        "Sweep points catalogued",
        "The catalogue is ready. Next cycle, I want to see which points get the same order even when the readings change.",
      ],
    ),
  ],
  "floresta-funcoes": [
    milestone("py-func-04", "SysAdmin, Monitoração de Rede",
      [
        "Identifique o que a rotina usa quando uma chamada chega sem configuração.",
        "Padrão da rotina identificado",
        "Anotei o padrão usado nas chamadas incompletas. Agora consigo distinguir um parâmetro escolhido por alguém de um valor que entrou sozinho.",
      ],
      [
        "Identify which value the routine uses when a call arrives without a setting.",
        "Routine default identified",
        "I logged the default used on incomplete calls. Now I can tell a parameter someone chose from a value the routine supplied.",
      ],
    ),
    milestone("py-func-06", "SysAdmin, Monitoração de Rede",
      [
        "Reúna a regra copiada em uma função para que os três setores usem a mesma decisão.",
        "Regra compartilhada revisada",
        "Troquei as três cópias pela rotina comum na bancada. Agora podemos verificar uma mudança sem perseguir três versões da mesma regra.",
      ],
      [
        "Move the copied rule into one function so all three sectors use the same decision.",
        "Shared rule reviewed",
        "I replaced the three copies with the shared routine on the bench. Now we can check a change without chasing three versions of the same rule.",
      ],
    ),
    milestone("py-func-13", "AI-7",
      [
        "Reproduza a contagem de um ciclo curto para acompanhar por onde a chamada passa.",
        "Sequência de chamadas reconstruída",
        "Segui a contagem até a última chamada. Vou levar essa sequência ao SysAdmin para compararmos com as rotinas em execução.",
      ],
      [
        "Reproduce a short countdown so we can follow each call in order.",
        "Call sequence reconstructed",
        "I followed the countdown to the final call. I'll take the sequence to SysAdmin so we can compare it with the running routines.",
      ],
    ),
    milestone("py-func-19", "SysAdmin, Monitoração de Rede",
      [
        "Registre as chamadas da rotina para que a equipe possa seguir uma decisão desde a origem.",
        "Rastro das chamadas disponível",
        "A próxima chamada vai deixar um rastro. Quando o mesmo bloqueio aparecer em outro setor, teremos por onde começar a busca.",
      ],
      [
        "Log the routine's calls so the crew can trace a decision back to its source.",
        "Call trace available",
        "The next call will leave a trace. When the same lockdown shows up in another sector, we'll know where to start looking.",
      ],
    ),
  ],
  "cripta-dicionarios": [
    milestone("py-dict-04", "Lia",
      [
        "Confira o que o cadastro retorna quando o campo de justificativa está ausente.",
        "Justificativa ausente registrada",
        "Antes diziam que o campo existia e eu não tinha acesso. Guarde essa leitura. Agora dá para perguntar quem aprovou um risco sem justificativa.",
      ],
      [
        "Check what the record returns when the justification field is missing.",
        "Missing justification recorded",
        "They used to say the field existed and I couldn't see it. Keep that reading. Now we can ask who signed off on a risk without a reason.",
      ],
    ),
    milestone("py-dict-09", "Guardião da Cripta",
      [
        "Reúna os valores dos registros para comparar o que o cofre realmente guarda.",
        "Valores do cofre reunidos",
        "Separei os valores dos nomes dos campos. Na próxima verificação, compare o que foi escrito com o que o resumo diz que existe.",
      ],
      [
        "Gather the stored values so we can compare what the vault actually holds.",
        "Vault values collected",
        "I separated the values from the field names. On the next check, compare what was written with what the summary claims is there.",
      ],
    ),
    milestone("py-dict-15", "AI-7",
      [
        "Conte as entradas na amostra do cofre e registre o total de referência.",
        "Contagem de referência registrada",
        "Vou guardar esse total com a data. Se o resumo mudar de novo, vamos conseguir comparar com o que estava guardado hoje.",
      ],
      [
        "Count the entries in the vault sample and record the reference total.",
        "Reference count recorded",
        "I'll keep that total with the date. If the summary changes again, we'll have today's records to compare it against.",
      ],
    ),
    milestone("py-dict-20", "Guardião da Cripta",
      [
        "Reconstrua a contagem do cofre para localizar o registro que interrompe a consulta.",
        "Consulta ao cofre recuperada",
        "A contagem voltou a bater com os registros. Guarde a referência do lote. Vamos precisar dela para pedir a cópia da ordem de bloqueio.",
      ],
      [
        "Rebuild the vault count to find the record that breaks the lookup.",
        "Vault lookup restored",
        "The count matches the records again. Keep the batch reference. We'll need it to request a copy of the lockdown order.",
      ],
    ),
  ],
  "fortaleza-oop": [
    milestone("py-oop-04", "Arquiteto de Sistemas",
      [
        "Mude o estado de uma unidade na bancada para conferir quando o portão responde.",
        "Estado da unidade verificado",
        "O painel acompanhou a mudança na instância. Agora podemos testar uma comporta de cada vez e identificar qual controle respondeu.",
      ],
      [
        "Change one test unit's state to see when the gate responds.",
        "Unit state verified",
        "The panel followed that instance's change. We can now test one gate at a time and identify which control responded.",
      ],
    ),
    milestone("py-oop-06", "Lia",
      [
        "Teste a comporta com os casos que a equipe das Docas trouxe.",
        "Testes da comporta concluídos",
        "A equipe levou uma cópia dos testes. Na próxima troca de turno, dá para conferir a comporta na bancada antes de pôr a regra em serviço.",
      ],
      [
        "Test the gate with the cases the Docks crew brought.",
        "Gate tests complete",
        "The crew took a copy of the tests. At the next shift change, they can check the gate on the bench before putting the rule into service.",
      ],
    ),
    milestone("py-oop-12", "Arquiteto de Sistemas",
      [
        "Compare o comportamento da variante com o da unidade que ela herda.",
        "Variante da unidade identificada",
        "A variante responde à mesma chamada com outra regra. Vou marcar os modelos na bancada para ninguém trocar um pelo outro na manutenção.",
      ],
      [
        "Compare the variant's behavior with the unit it inherits from.",
        "Control variant identified",
        "The variant handles the same call with a different rule. I'll label the models on the bench so maintenance doesn't swap them.",
      ],
    ),
    milestone("py-oop-19", "AI-7",
      [
        "Monte o controlador em partes para identificar quem recebe a ordem de movimento.",
        "Controlador de teste montado",
        "A unidade separada agora recebe o comando pelo controlador. Se a comporta travar, teremos um ponto definido para conferir a ordem.",
      ],
      [
        "Assemble the controller from separate parts to identify which receives the move command.",
        "Test controller assembled",
        "The separate unit now gets the command from the controller. If the gate sticks, we'll have a specific place to check the order.",
      ],
    ),
  ],
  "bunker-excecoes": [
    milestone("py-exc-03", "Mestre da Resiliência",
      [
        "Faça o diagnóstico indicar a falha esperada em vez de deixar o falso alarme seguir adiante.",
        "Falso alarme isolado",
        "A bancada acusou a falha no ponto certo. Vou colocar o caso na simulação do relay e conferir se a entrega aparece no log.",
      ],
      [
        "Make the diagnostic flag the expected failure before the false alarm passes downstream.",
        "False alarm isolated",
        "The bench caught the failure at the right point. I'll put the case in the relay simulation and check whether the delivery appears in the log.",
      ],
    ),
    milestone("py-exc-08", "AI-7",
      [
        "Confirme quando uma leitura segue pelo caminho reservado a operações bem-sucedidas.",
        "Caminho de sucesso verificado",
        "Agora sabemos qual mensagem pertence a uma leitura concluída. Posso comparar com o registro antigo sem confundir tentativa com entrega.",
      ],
      [
        "Confirm when a reading follows the path reserved for successful operations.",
        "Success path verified",
        "We know which message belongs to a completed reading. I can compare it with the old log without confusing an attempt with a delivery.",
      ],
    ),
    milestone("py-exc-15", "Mestre da Resiliência",
      [
        "Identifique a falha com um tipo próprio para que a equipe saiba o que investigar.",
        "Falha do relay identificável",
        "A próxima falha desse tipo vai chegar com um nome. A manutenção vai saber que precisa conferir o relay e buscar o registro da entrega.",
      ],
      [
        "Give the failure its own type so the crew knows what to investigate.",
        "Relay failure identifiable",
        "The next failure of this kind will have a name. Maintenance will know to check the relay and find the delivery record.",
      ],
    ),
    milestone("py-exc-20", "Lia",
      [
        "Siga o rastro no log para descobrir por onde o pedido de insulina se perdeu.",
        "Rastro da entrega recuperado",
        "Achei o horário em que o pedido sumiu. A enfermaria guardou a via no papel. Agora temos as duas pontas para comparar com os registros da Refinaria.",
      ],
      [
        "Follow the log trail to find where the insulin request was lost.",
        "Delivery trail recovered",
        "I found the time the request vanished. The clinic kept the paper copy. Now we have both ends to check against the Refinery records.",
      ],
    ),
  ],
  "refinaria-dados": [
    milestone("ds-pandas-06", "Engenheiro de Dados",
      [
        "Agrupe os registros por setor para localizar onde a contagem se concentra.",
        "Registros agrupados por setor",
        "Agora temos um total para cada setor. Abra o lote das Docas quando chegar à comparação de entregas. A lista que veio da rua usa outra chave.",
      ],
      [
        "Group the records by sector to find where the counts are concentrated.",
        "Records grouped by sector",
        "We now have a total for each sector. Open the Docks batch when you reach the delivery comparison. The list from the street uses a different key.",
      ],
    ),
    milestone("ds-pandas-12", "AI-7",
      [
        "Conte os campos vazios para separar ausência de registro de uma contagem de zero.",
        "Campos ausentes identificados",
        "Marquei as colunas incompletas. Na próxima comparação, vou conservar os vazios para mostrar onde a Refinaria ficou sem informação.",
      ],
      [
        "Count missing fields to distinguish an absent record from a count of zero.",
        "Missing fields identified",
        "I marked the incomplete columns. In the next comparison I'll keep the gaps so we can see where the Refinery ran out of information.",
      ],
    ),
    milestone("ds-pandas-22", "Lia",
      [
        "Cruze as saídas do depósito com as entregas que chegaram à enfermaria.",
        "Recebimentos do depósito cruzados",
        "Achei as caixas que saíram e nunca chegaram aqui. Vou pedir a segunda via dos recibos. Dá para usar os números no painel do próximo setor.",
      ],
      [
        "Match warehouse dispatches against the deliveries that reached the clinic.",
        "Warehouse receipts reconciled",
        "I found the boxes that went out and never made it here. I'll ask for copies of the receipts. We can use those numbers on the next sector's dashboard.",
      ],
    ),
    milestone("ds-numpy-05", "Técnico de Matrizes",
      [
        "Reorganize o lote numérico para que cada linha possa ser inspecionada separadamente.",
        "Lote pronto para inspeção",
        "A contagem de valores continua a mesma. Agora consigo conferir cada linha antes de enviar a tabela para a Sala de Comando.",
      ],
      [
        "Reshape the numeric batch so each row can be inspected separately.",
        "Batch ready for inspection",
        "The value count is unchanged. Now I can check each row before sending the table to the Command Room.",
      ],
    ),
  ],
  "sala-comando-visual": [
    milestone("ds-viz-05", "Estrategista de Dados",
      [
        "Mostre a distribuição das leituras para conferir o que uma média esconderia.",
        "Distribuição das leituras visível",
        "Agora consigo ver em quais intervalos as leituras se acumulam. Vou colocar esse gráfico ao lado do resumo que AURORA usa.",
      ],
      [
        "Show the distribution of readings to see what a mean would hide.",
        "Readings distribution visible",
        "I can see which ranges collect most of the readings. I'll put this chart next to the summary AURORA uses.",
      ],
    ),
    milestone("ds-viz-12", "Lia",
      [
        "Identifique cada série para quem recebe o painel saber de onde veio a leitura.",
        "Séries do painel identificadas",
        "Agora dá para ler qual linha representa cada série sem adivinhar pela cor. Vou mandar o painel de volta para a enfermaria.",
      ],
      [
        "Label each series so whoever gets the dashboard knows where each reading came from.",
        "Chart series identified",
        "We can read which line represents each series without guessing by color. I'll send the dashboard back to the clinic.",
      ],
    ),
    milestone("ds-viz-19", "Estrategista de Dados",
      [
        "Marque o ponto que a equipe precisa verificar na próxima inspeção.",
        "Ponto de auditoria marcado",
        "Coloquei a anotação na cópia da equipe. Quando o ponto mudar, já temos como mostrar onde ele estava neste registro.",
      ],
      [
        "Mark the point the crew needs to check at the next inspection.",
        "Audit point marked",
        "I put the annotation on the crew's copy. If the point moves, we can show where it stood in this record.",
      ],
    ),
    milestone("ds-viz-27", "AI-7",
      [
        "Monte a linha que permite acompanhar uma leitura ao longo da sequência.",
        "Sequência de leituras visível",
        "Agora dá para seguir as mudanças ponto a ponto. Vou levar essa sequência ao Laboratório Neural para comparar com as previsões.",
      ],
      [
        "Plot a line that follows the readings across the sequence.",
        "Readings sequence visible",
        "We can now follow the changes point by point. I'll take this sequence to the Neural Lab so we can compare it with predictions.",
      ],
    ),
  ],
  "laboratorio-neural": [
    milestone("ds-ml-06", "Mente Sintética",
      [
        "Prepare uma árvore de decisão para podermos inspecionar as perguntas feitas pelo classificador.",
        "Árvore de referência disponível",
        "Guardei a árvore da bancada. Ela nos dá um caminho que conseguimos ler antes de comparar com o modelo que foi colocado em produção.",
      ],
      [
        "Prepare a decision tree so we can inspect the questions the classifier asks.",
        "Reference tree available",
        "I saved the bench tree. It gives us a path we can read before we compare it with the model that went live.",
      ],
    ),
    milestone("ds-ml-13", "AI-7",
      [
        "Prepare um segundo modelo para conferir como as previsões mudam entre abordagens.",
        "Segundo modelo de teste pronto",
        "Vou rodar os mesmos casos nos dois modelos. Se as previsões discordarem, temos uma lista inicial para revisar caso a caso.",
      ],
      [
        "Prepare a second model to see how predictions vary across approaches.",
        "Second test model ready",
        "I'll run the same cases through both models. Where the predictions differ, we'll have a list to review one case at a time.",
      ],
    ),
    milestone("ds-ml-20", "Lia",
      [
        "Compare as classes previstas e reais para descobrir quem foi marcado por engano.",
        "Erros do classificador separados",
        "Essa tabela me diz por onde começar. Vou pedir que revisem primeiro as pessoas barradas por engano. Tenho os nomes na lista da enfermaria.",
      ],
      [
        "Compare predicted and actual classes to find who was flagged by mistake.",
        "Classifier errors separated",
        "This table tells me where to start. I'll ask them to review the people turned away by mistake first. I have their names on the clinic list.",
      ],
    ),
    milestone("ds-ml-26", "Mente Sintética",
      [
        "Avalie o modelo em mais de uma divisão antes de confiar no resultado.",
        "Desempenho reavaliado",
        "Vou guardar as pontuações por divisão. Assim a próxima equipe consegue ver se o resultado se repetiu ao trocar os exemplos de avaliação.",
      ],
      [
        "Evaluate the model across multiple splits before relying on the result.",
        "Performance reassessed",
        "I'll keep the scores for each split. The next crew can see whether the result held up when the evaluation examples changed.",
      ],
    ),
  ],
  "nucleo-sintetico": [
    milestone("ds-dl-07", "Curador de Pesos",
      [
        "Confira como a rede reparte a saída entre as classes antes que o painel escolha uma só.",
        "Saída por classe disponível",
        "Separei os valores por classe. Agora conseguimos ver quando duas saídas ficaram próximas antes de o painel reduzir tudo a uma decisão.",
      ],
      [
        "Check how the network divides its output across classes before the dashboard picks one.",
        "Per-class output available",
        "I separated the values for each class. We can see when two outputs were close before the dashboard reduced them to one decision.",
      ],
    ),
    milestone("ds-dl-14", "AI-7",
      [
        "Prepare uma rede que possa ler uma sequência de passagens da varredura.",
        "Leitura da sequência preparada",
        "A bancada já aceita uma sequência inteira. Vou buscar o registro do Iter-8 para testar as passagens na ordem em que ocorreram.",
      ],
      [
        "Prepare a network that can read a sequence of sweep passes.",
        "Sequence input ready",
        "The bench now takes a full sequence. I'll get Iter-8's log so we can test the passes in the order they happened.",
      ],
    ),
    milestone("ds-dl-20", "Curador de Pesos",
      [
        "Configure um ponto de recuperação antes da próxima rodada de treino.",
        "Ponto de recuperação preparado",
        "A próxima rodada pode guardar a melhor versão observada. Se a nova cópia perder precisão, já sabemos qual versão queremos recuperar.",
      ],
      [
        "Configure a recovery point before the next training round.",
        "Recovery point prepared",
        "The next round can save the best version it sees. If a new copy loses accuracy, we'll know which version to recover.",
      ],
    ),
    milestone("ds-dl-27", "AI-7",
      [
        "Ative o rastreio do gradiente na bancada para investigar como a rede responde à mudança de um valor.",
        "Rastreio de gradiente ativo",
        "Já podemos acompanhar como uma mudança chega até a saída de teste. Vou guardar esse ensaio antes de comparar com as decisões da Câmara.",
      ],
      [
        "Enable gradient tracking on the bench to investigate how the network responds when a value changes.",
        "Gradient tracking active",
        "We can follow how a change reaches the test output. I'll keep this trial before we compare it with the Chamber's decisions.",
      ],
    ),
  ],
  "camara-probabilidades": [
    milestone("ds-stat-06", "Estatístico Cibernético",
      [
        "Modele uma contagem de ocorrências para preparar a comparação com os registros do setor.",
        "Modelo de contagem preparado",
        "O cálculo ficou na bancada com as hipóteses anotadas. Quero comparar o que ele prevê com o que o rádio registrou.",
      ],
      [
        "Model an event count to prepare a comparison with the sector records.",
        "Count model prepared",
        "The calculation is on the bench with its assumptions written down. I want to compare what it predicts with what the radio recorded.",
      ],
    ),
    milestone("ds-stat-13", "AI-7",
      [
        "Compare as medições de dois grupos para avaliar se a diferença resiste a uma verificação.",
        "Comparação entre grupos registrada",
        "Separei o resultado e os dados usados no teste. Quem revisar a decisão vai conseguir conferir de quais grupos veio a diferença.",
      ],
      [
        "Compare measurements from two groups to check whether the difference holds up.",
        "Group comparison recorded",
        "I filed the result with the data used in the test. Whoever reviews the decision can check which groups the difference came from.",
      ],
    ),
    milestone("ds-stat-19", "Lia",
      [
        "Calcule a faixa de incerteza para que a equipe tenha mais informação do que um número só.",
        "Incerteza incluída no relatório",
        "Pus a faixa junto do valor na cópia da enfermaria. Agora a equipe consegue ver quanta informação ainda falta antes de aceitar essa regra.",
      ],
      [
        "Calculate the uncertainty interval so the crew has more than a single number.",
        "Uncertainty included in the report",
        "I put the range beside the number in the clinic's copy. The crew can see how much information is still missing before they accept that rule.",
      ],
    ),
    milestone("ds-stat-26", "Estatístico Cibernético",
      [
        "Prepare a estimativa e guarde os resultados da análise para revisão.",
        "Estimativa disponível para revisão",
        "Guardei os números junto das condições do ajuste. Se a previsão for usada numa ordem, quem receber pode conferir de onde ela saiu.",
      ],
      [
        "Prepare an estimate and retain the analysis results for review.",
        "Estimate available for review",
        "I kept the figures with the conditions used to fit the model. If a forecast becomes an order, the recipient can check where it came from.",
      ],
    ),
  ],
  "cronograma-temporal": [
    milestone("ds-ts-06", "Cronomante",
      [
        "Separe a mudança entre leituras do nível em que elas começam.",
        "Variações entre leituras isoladas",
        "Agora as mudanças aparecem sem carregar toda a leitura anterior. Vou conferir se o pico da ordem ainda aparece nessa cópia.",
      ],
      [
        "Isolate changes between readings from the level they start at.",
        "Changes between readings isolated",
        "The changes now stand on their own. I'll check whether the peak cited in the order still appears in this copy.",
      ],
    ),
    milestone("ds-ts-13", "AI-7",
      [
        "Ajuste a série histórica para termos uma previsão que possa ser confrontada com o registro.",
        "Modelo temporal ajustado",
        "Ajustei a referência com o trecho antigo. Quando vier a próxima leitura, podemos comparar com o que o modelo previa naquela data.",
      ],
      [
        "Fit the historical series so we have a forecast to check against the log.",
        "Time series model fitted",
        "I fitted the reference on the older segment. When the next reading comes through, we can compare it with what the model predicted on that date.",
      ],
    ),
    milestone("ds-ts-21", "Cronomante",
      [
        "Separe os períodos de treino e teste na ordem em que aconteceram.",
        "Datas de treino e teste separadas",
        "A previsão parou de consultar o próprio futuro. Vou anexar as datas ao relatório antes de mandar a contestação do Distrito 7.",
      ],
      [
        "Separate training and test periods in the order they happened.",
        "Training and test dates separated",
        "The forecast no longer consults its own future. I'll attach the dates before sending the District 7 appeal.",
      ],
    ),
    milestone("ds-ts-28", "Lia",
      [
        "Prepare janelas que relacionem leituras conhecidas com o que veio a seguir.",
        "Janelas de leitura organizadas",
        "Consegui seguir a ordem das passagens. Vou pedir ao pessoal da rua que confira os horários em que as sirenes tocaram.",
      ],
      [
        "Prepare windows that link known readings to what happened next.",
        "Reading windows organized",
        "I could follow the passes in order. I'll ask the street crew to check the times when the sirens sounded.",
      ],
    ),
  ],
  "sintetizador-linguagem": [
    milestone("ds-nlp-07", "Linguista Quântico",
      [
        "Leia pares de palavras para que o contexto da expressão apareça no registro.",
        "Contexto da expressão recuperado",
        "O registro agora guarda as palavras em pares. Posso mostrar onde a palavra suspeita aparece acompanhada de uma expressão médica.",
      ],
      [
        "Read word pairs so the expression's context appears in the log.",
        "Expression context recovered",
        "The log now keeps words in pairs. I can show where the flagged word appears as part of a medical expression.",
      ],
    ),
    milestone("ds-nlp-14", "AI-7",
      [
        "Identifique os trechos que representam nomes e lugares antes de revisar a mensagem.",
        "Entidades da mensagem separadas",
        "Marquei os trechos reconhecidos. A equipe que revisar a mensagem poderá localizar no original os nomes que o modelo destacou.",
      ],
      [
        "Identify spans that represent names and places before reviewing the message.",
        "Message entities marked",
        "I marked the recognized spans. The crew reviewing the message can find the names the model highlighted in the original.",
      ],
    ),
    milestone("ds-nlp-21", "Lia",
      [
        "Passe a mensagem por uma cópia do processamento para observar como o modelo a lê.",
        "Cópia da leitura da mensagem pronta",
        "A mensagem curta veio de uma enfermeira nova. Guardei a versão que ela escreveu. Vou mandar as duas para quem revisar a classificação.",
      ],
      [
        "Run the message through a copy of the pipeline to see how the model reads it.",
        "Message reading copy ready",
        "The short message came from a new nurse. I kept the version she wrote. I'll send both to whoever reviews the classification.",
      ],
    ),
    milestone("ds-nlp-28", "Linguista Quântico",
      [
        "Busque mensagens próximas para que a auditoria possa comparar a frase com outros casos.",
        "Mensagens relacionadas localizadas",
        "Encontrei referências próximas para a revisão. Vou enviar os textos completos junto dos resultados de busca. Alguém precisa poder conferir a comparação.",
      ],
      [
        "Find nearby messages so the audit can compare the phrase with other cases.",
        "Related messages located",
        "I found nearby references for the review. I'll send the full messages with the search results so someone can check the comparison.",
      ],
    ),
  ],
  "oraculo-generativo": [
    milestone("ds-llm-07", "Engenheiro de Prompt",
      [
        "Capture a resposta em partes para registrar a ordem em que o Oráculo escreve.",
        "Fluxo de resposta registrado",
        "Guardei os trechos na ordem em que chegaram. Se a resposta mencionar uma fonte, agora podemos conferir quando ela apareceu.",
      ],
      [
        "Capture the response in pieces so we can log the order in which the Oracle writes.",
        "Response stream recorded",
        "I saved the pieces in the order they arrived. If the answer cites a source, we can check when it appeared.",
      ],
    ),
    milestone("ds-llm-13", "AI-7",
      [
        "Vincule os trechos recuperados à consulta para que a equipe possa conferir a fonte.",
        "Fonte vinculada à consulta",
        "Achei um caminho até a fonte. Quero deixar a referência junto de cada registro que a equipe levar para a próxima diretiva.",
      ],
      [
        "Attach retrieved passages to the query so the crew can check the source.",
        "Source linked to the query",
        "I found a path to the source. I want to keep the reference with every record the crew carries into the next directive.",
      ],
    ),
    milestone("ds-llm-21", "Engenheiro de Prompt",
      [
        "Defina como a cópia de teste deve lidar com uma saída que viola a regra.",
        "Regra de revisão preparada",
        "O caso fora da regra entra na lista de revisão. Agora dá para repetir o teste com uma saída diferente e comparar o tratamento.",
      ],
      [
        "Define how the test copy should handle output that breaks the rule.",
        "Review rule prepared",
        "The out-of-rule case goes on the review list. We can now repeat the test with different output and compare how it is handled.",
      ],
    ),
    milestone("ds-llm-30", "Lia",
      [
        "Avalie as respostas de teste antes de entregar as evidências do Oráculo.",
        "Avaliação do Oráculo entregue",
        "Recebi a avaliação e os registros das Docas. Vou deixar uma cópia com a enfermaria. Quando o Core atender, leve a outra com você.",
      ],
      [
        "Evaluate the test replies before handing over the Oracle evidence.",
        "Oracle evaluation delivered",
        "I have the evaluation and the Docks records. I'll leave one copy with the clinic. When the Core answers, take the other with you.",
      ],
    ),
  ],
};

export function getCampaignMilestone(worldId: string, challengeId: string) {
  return CAMPAIGN_MILESTONES[worldId]?.find((milestone) => milestone.challengeId === challengeId);
}

export function getSectorStory(
  worldId: string,
  isCompleted: (id: string) => boolean,
  isPlanned: (id: string) => boolean = () => true,
) {
  const milestones = CAMPAIGN_MILESTONES[worldId] ?? [];
  const completed = milestones.filter(({ challengeId }) => isCompleted(challengeId));
  return {
    completed,
    latest: completed.at(-1),
    next: milestones.find(({ challengeId }) => !isCompleted(challengeId) && isPlanned(challengeId)),
  };
}
