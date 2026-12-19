import type { Scenario } from "../dockerShift";

interface CaseText {
  topic: string;
  title: string;
  report: string;
  goal: string;
  hint: string;
  question: string;
  options: string[];
  answer: number;
  why: string;
}

type Cases = Record<Scenario["id"], CaseText>;

const pt: Cases = {
  lifecycle: {
    topic: "Ciclo de vida", title: "Portal fora do ar",
    report: "A equipe das Docas perdeu o painel após uma parada programada. A imagem nginx:alpine ainda está no servidor. Descubra o que aconteceu com a instância portal.",
    goal: "Inicie o portal original, preserve o ID e confirme a resposta HTTP na porta 8080.",
    hint: "docker ps lista os processos de contêineres ativos. Com -a você também vê os encerrados. Use start com o nome que aparece na última coluna.",
    question: "Por que usar start preservou o ID do portal?",
    options: ["Baixou novamente a imagem", "Iniciou a mesma instância", "Criou outro contêiner com a mesma tag"], answer: 1,
    why: "start inicia um contêiner existente e mantém a camada gravável. run cria uma instância com outro ID.",
  },
  publish: {
    topic: "Portas", title: "Ativo, mas inacessível",
    report: "O portal aparece como ativo. No host, a equipe recebe conexão recusada. Compare a porta publicada com a porta em que o nginx escuta.",
    goal: "Recrie portal com nginx:alpine e publique a porta 8080 do host na porta 80 do serviço.",
    hint: "Leia -p como HOST:CONTÊINER. Para mudar esse mapeamento, pare e remova a instância, depois crie outra com o mesmo nome.",
    question: "Em -p 8080:80, quem recebe a conexão na porta 80?",
    options: ["O navegador", "O registro de imagens", "O nginx dentro do contêiner"], answer: 2,
    why: "O host recebe a conexão em 8080 e a encaminha à porta 80 do contêiner. O processo precisa estar escutando ali.",
  },
  environment: {
    topic: "Ambiente", title: "O banco encerra na partida",
    report: "A inicialização de db terminou com código 1. Leia os logs e identifique a variável ausente. Use apenas valores fictícios neste laboratório.",
    goal: "Recrie db com postgres:16, POSTGRES_DB=cargas e POSTGRES_PASSWORD=lab. Verifique se aceita conexões.",
    hint: "O banco já está parado. Remova a instância e use uma opção -e por variável antes do nome da imagem.",
    question: "Por que reiniciar a instância antiga repetia o erro?",
    options: ["O ambiente de criação continuava igual", "A tag 16 expirou", "Faltava publicar a porta 5432"], answer: 0,
    why: "restart reaproveita a configuração. O PostgreSQL precisava da variável na primeira inicialização. pg_isready testa a disponibilidade do servidor.",
  },
  storage: {
    topic: "Volumes", title: "O manifesto deve sobreviver",
    report: "Grave LOTE-42 em /dados/turno.txt no emissor. O arquivo deve chegar ao próximo turno mesmo depois da remoção desse contêiner.",
    goal: "Remova emissor. Crie leitor com alpine sleep 3600, monte o volume arquivo em /dados e leia o manifesto.",
    hint: "Mounts mostra a origem e o destino. O nome antes dos dois-pontos precisa ser o mesmo nas duas instâncias. O comando sh -c é interpretado apenas pela simulação.",
    question: "Onde ficou o manifesto depois de docker rm emissor?",
    options: ["Na imagem alpine", "No volume nomeado arquivo", "Na memória do processo"], answer: 1,
    why: "A camada gravável pertence à instância. O volume tem ciclo de vida próprio e pode ser montado por outro contêiner.",
  },
  network: {
    topic: "Rede", title: "Um nome sem resposta",
    report: "O cliente não consegue acessar http://portal:80 pelo nome. Inspecione a rede cais e descubra qual das duas instâncias está de fora.",
    goal: "Conecte cliente à rede cais, mantenha a conexão com bridge e teste o portal internamente, sem publicar portas.",
    hint: "network connect recebe a rede e depois o contêiner. Em uma rede bridge criada pelo usuário, o DNS do Docker permite localizar o serviço pelo nome.",
    question: "Por que o cliente consegue abrir o portal sem -p?",
    options: ["O Docker publicou tudo", "O portal passou a usar localhost", "Os dois compartilham uma rede com DNS interno"], answer: 2,
    why: "Na rede cais, cliente resolve portal e acessa a porta interna 80. Publicar uma porta no host seria outra forma de acesso.",
  },
  recovery: {
    topic: "Recuperação", title: "Último embarque",
    report: "A API de cargas falhou após o deploy. Ela escuta em 8000 e depende do banco db na rede cais. Recupere /health sem substituir o banco original nem expor sua porta.",
    goal: "Inicie db. Recrie api com docas/api:1.0, DB_HOST=db, rede cais e 8080:8000. Preserve pgdata e confirme HTTP 200.",
    hint: "localhost dentro de api aponta para a própria instância. Uma resposta 503 indica que a API foi alcançada, mas ainda não conseguiu falar com o banco.",
    question: "Se /health retorna 503 em vez de conexão recusada, o que mudou?",
    options: ["A API respondeu, mas a dependência falhou", "O banco está pronto", "O cliente perdeu o acesso à API"], answer: 0,
    why: "A publicação da porta conduziu a requisição até a aplicação. Para obter 200, a API também precisou resolver db, conectar ao PostgreSQL e encontrar a base cargas.",
  },
};

const en: Cases = {
  lifecycle: {
    topic: "Lifecycle", title: "Dashboard offline",
    report: "The Docks team lost the dashboard after scheduled downtime. The nginx:alpine image is still on the host. Find out what happened to the portal instance.",
    goal: "Start the original portal, preserve its ID and verify HTTP on port 8080.",
    hint: "docker ps lists running containers. Add -a to include exited ones. Use start with the name in the last column.",
    question: "Why did start preserve the portal ID?",
    options: ["It pulled the image again", "It started the same instance", "It created a container with the same tag"], answer: 1,
    why: "start runs an existing container and keeps its writable layer. run creates an instance with a new ID.",
  },
  publish: {
    topic: "Ports", title: "Running but unreachable",
    report: "The portal looks active, but the host gets a refused connection. Compare the published port with the port nginx listens on.",
    goal: "Recreate portal from nginx:alpine and publish host port 8080 to service port 80.",
    hint: "Read -p as HOST:CONTAINER. Stop and remove the instance, then recreate it with the same name and new mapping.",
    question: "In -p 8080:80, who receives the connection on port 80?",
    options: ["The browser", "The image registry", "nginx inside the container"], answer: 2,
    why: "The host receives traffic on 8080 and forwards it to port 80 in the container. A process must be listening there.",
  },
  environment: {
    topic: "Environment", title: "Database exits at startup",
    report: "db exited with code 1. Read the logs to find the missing variable. Only use fictional values in this lab.",
    goal: "Recreate db from postgres:16 with POSTGRES_DB=cargas and POSTGRES_PASSWORD=lab. Verify that it accepts connections.",
    hint: "The database has stopped. Remove that instance and add one -e option per variable before the image name.",
    question: "Why did restarting the old instance repeat the error?",
    options: ["The original environment was unchanged", "Tag 16 expired", "Port 5432 was unpublished"], answer: 0,
    why: "restart reuses the configuration. PostgreSQL needed a variable during initialization. pg_isready tests server availability.",
  },
  storage: {
    topic: "Volumes", title: "Save the cargo manifest",
    report: "Write LOTE-42 to /dados/turno.txt in emissor. The next shift must be able to retrieve it after that container is removed.",
    goal: "Remove emissor. Create leitor using alpine sleep 3600, mount arquivo at /dados and read the manifest.",
    hint: "Mounts shows source and destination. Reuse the volume name before the colon. The sh -c command is interpreted only by the simulator.",
    question: "Where did the manifest remain after docker rm emissor?",
    options: ["In the alpine image", "In the named volume arquivo", "In process memory"], answer: 1,
    why: "The writable layer belongs to an instance. Volumes have their own lifecycle and can be mounted by another container.",
  },
  network: {
    topic: "Network", title: "A name with no answer",
    report: "cliente cannot reach http://portal:80 by name. Inspect the cais network and find the missing instance.",
    goal: "Connect cliente to cais, keep its bridge connection and test the portal internally without publishing ports.",
    hint: "network connect takes the network first, then the container. A user-defined bridge provides internal name resolution.",
    question: "Why can cliente reach portal without -p?",
    options: ["Docker published every port", "The portal now uses localhost", "They share a network with internal DNS"], answer: 2,
    why: "On cais, cliente resolves portal and reaches its internal port 80. Publishing to the host would provide a separate route.",
  },
  recovery: {
    topic: "Recovery", title: "Last shipment",
    report: "The cargo API failed after deployment. It listens on 8000 and depends on db on the cais network. Restore /health without replacing the original database or publishing its port.",
    goal: "Start db. Recreate api using docas/api:1.0, DB_HOST=db, network cais and 8080:8000. Keep pgdata and confirm HTTP 200.",
    hint: "Inside api, localhost means the API itself. HTTP 503 means you reached the application but it could not reach the database.",
    question: "What changed if /health returns 503 instead of a refused connection?",
    options: ["The API replied but its dependency failed", "The database is ready", "The client lost access to the API"], answer: 0,
    why: "Port publishing delivered the request to the application. To return 200, the API also had to resolve db, reach PostgreSQL and find the cargas database.",
  },
};

export const shiftText = { pt, en };
