

## Plano: Board de Tarefas Kanban (React + Tailwind)

### 1. Autenticação (JWT)
- **Tela de Login** (`/auth/login`) — email/senha, chamada para `POST /auth/login`, armazenamento do token JWT
- **Tela de Cadastro** (`/auth/logon`) — formulário de registro, chamada para `POST /auth/logon`
- **Gerenciamento de sessão** — interceptor para enviar token em todas as requisições, redirect automático quando não autenticado
- **Logout** — limpar token e redirecionar para login

### 2. Dashboard — Lista de Boards
- Tela principal após login mostrando todos os boards do usuário
- Card para cada board com título e descrição
- Botão para criar novo board (modal com título e descrição)
- Opções de editar e deletar board

### 3. Visualização do Board (Kanban)
- Layout estilo Trello com colunas lado a lado e scroll horizontal
- **5 tipos de coluna no board:**
  - 🟡 **CREATED** — coluna fixa (front-end only), mostra tarefas com status CREATED
  - 🔵 **STARTED** — coluna fixa (front-end only), mostra tarefas com status STARTED
  - 🟢 **Colunas IN_PROGRESS** — colunas dinâmicas vindas do back-end, cada uma com suas tarefas
  - ✅ **COMPLETED** — coluna fixa (front-end only), mostra tarefas completadas
  - ❌ **CANCELLED** — coluna fixa (front-end only), mostra tarefas canceladas
- Botão para adicionar novas colunas (que serão do tipo IN_PROGRESS)
- Editar/deletar colunas customizadas

### 4. Drag & Drop de Tarefas
- Arrastar tarefas entre colunas para alterar status/coluna
- Ao mover para uma coluna IN_PROGRESS, chama `PATCH /task/changeColumn`
- Ao mover para CREATED/STARTED/COMPLETED/CANCELLED, atualiza o status da tarefa via `PATCH /task`
- Feedback visual durante o arrasto (sombra, placeholder)

### 5. Gerenciamento de Tarefas
- **Criar tarefa** — modal com título, descrição, seleção de responsável (manager)
- **Visualizar tarefa** — modal/painel lateral com todos os detalhes (criador, manager, datas, status, bloqueios)
- **Editar tarefa** — edição inline ou modal
- **Deletar tarefa** — confirmação antes de remover
- **Bloquear/Desbloquear tarefa** — indicador visual de tarefa bloqueada, modal para informar motivo do bloqueio

### 6. Cards de Tarefa
- Exibir nome, descrição resumida, status com badge colorido
- Indicador visual se está bloqueada (ícone de cadeado)
- Avatar/nome do responsável (manager)
- Data de criação e tempo na coluna atual

### 7. Camada de Serviços (API Client)
- Serviço HTTP centralizado com Axios ou fetch configurado para `http://localhost:8080`
- URL base da API configurável via variável de ambiente
- Interceptor para JWT em todas as requisições
- Tratamento de erros com toast notifications
- Tipagem TypeScript completa baseada nos schemas da OpenAPI

### 8. Design & UX
- Estilo Kanban visual limpo com Tailwind CSS
- Cores distintas para cada status de tarefa
- Responsivo (desktop prioritário, mas funcional em mobile)
- Toast notifications para feedback de ações (criação, edição, erro)
- Loading states e skeletons durante carregamento

