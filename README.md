# Contatos API

API REST para gerenciar uma lista de contatos (nome e telefone), feita com **Node.js**, **Express**, **TypeScript** e **MySQL**.

## Sumário

- [Stack](#stack)
- [Como rodar](#como-rodar)
- [Endpoints](#endpoints)
- [Regras de validação](#regras-de-validação)
- [Arquitetura](#arquitetura)
- [Decisões técnicas](#decisões-técnicas)
- [Testes e qualidade](#testes-e-qualidade)

## Stack

| Item           | Escolha                                                                    |
| -------------- | -------------------------------------------------------------------------- |
| Runtime        | Node.js 20+                                                                |
| Framework HTTP | Express 5                                                                  |
| Linguagem      | TypeScript (modo `strict`)                                                 |
| Banco de dados | MySQL 8.4 (driver `mysql2`, com pool de conexões e queries parametrizadas) |
| Validação      | Zod                                                                        |
| Testes         | Jest + Supertest                                                           |
| Qualidade      | ESLint + Prettier                                                          |
| Ambiente       | Dockerfile próprio (multi-stage) + Docker Compose                          |

## Como rodar

### Pré-requisitos

- Node.js 20 ou superior e npm
- Docker e Docker Compose (opção 1) **ou** um MySQL 8 rodando localmente (opção 2)

### 1. Instalar dependências e configurar o ambiente

```bash
npm install
cp .env.example .env
```

O `npm install` também gera o `package-lock.json`, usado pelo `npm ci` dentro da imagem Docker.

Variáveis do `.env`:

| Variável              | Descrição                                         | Padrão |
| --------------------- | ------------------------------------------------- | ------ |
| `PORT`                | Porta da API                                      | `3000` |
| `DB_HOST`             | Host do MySQL                                     | —      |
| `DB_PORT`             | Porta do MySQL                                    | `3306` |
| `DB_NAME`             | Nome do banco                                     | —      |
| `DB_USER`             | Usuário do banco                                  | —      |
| `DB_PASSWORD`         | Senha do usuário                                  | —      |
| `DB_CONNECTION_LIMIT` | Máximo de conexões no pool                        | `10`   |
| `DB_ROOT_PASSWORD`    | Senha de root (usada só pelo container do MySQL)  | —      |
| `DB_EXTERNAL_PORT`    | Porta do MySQL exposta pelo Docker na sua máquina | `3307` |
| `API_EXTERNAL_PORT`   | Porta da API exposta pelo Docker na sua máquina   | `3000` |
| `DB_ALLOW_PUBLIC_KEY_RETRIEVAL` | Permite buscar a chave pública do MySQL na autenticação `caching_sha2_password` (use `true` só em ambiente local) | `false` |

As variáveis são validadas na inicialização: se faltar alguma obrigatória, a aplicação não sobe e mostra qual está errada.

### Opção 1 — Tudo com Docker (recomendado)

```bash
docker compose up --build
```

O Compose sobe o MySQL, espera o healthcheck dele ficar saudável e só então sobe a API. O `entrypoint.sh` da imagem cria a tabela (`migrate`) e inicia o servidor automaticamente.

A API fica em `http://localhost:3000`.

### Opção 2 — API local + MySQL

1. Tenha um MySQL acessível. Você pode subir apenas o banco do Compose:

   ```bash
   docker compose up -d mysql
   ```

   Com o `.env` padrão, a API local conecta nele por `127.0.0.1:3307`.

   Se preferir um MySQL instalado na máquina, crie o banco e o usuário e ajuste `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD` e `DB_NAME` no `.env`:

   ```sql
   CREATE DATABASE contatos CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   CREATE USER 'contatos'@'%' IDENTIFIED BY 'contatos';
   GRANT ALL PRIVILEGES ON contatos.* TO 'contatos'@'%';
   ```

2. Crie a tabela e inicie a API em modo desenvolvimento:

   ```bash
   npm run db:migrate
   npm run dev
   ```

Para rodar a versão compilada: `npm run build && npm start`.

## Endpoints

Todas as respostas são JSON. O contrato usa os nomes em português pedidos no enunciado (`nome`, `telefone`).

| Método   | Rota            | Descrição                    | Sucesso                        |
| -------- | --------------- | ---------------------------- | ------------------------------ |
| `POST`   | `/contatos`     | Cria um contato              | `201` com o contato criado     |
| `GET`    | `/contatos`     | Lista todos os contatos      | `200` com a lista              |
| `PATCH`  | `/contatos/:id` | Atualiza nome e/ou telefone  | `200` com o contato atualizado |
| `DELETE` | `/contatos/:id` | Remove um contato            | `204` sem corpo                |
| `GET`    | `/health`       | Verifica se a API está no ar | `200`                          |

### Exemplos

```bash
curl -X POST http://localhost:3000/contatos \
  -H "Content-Type: application/json" \
  -d '{"nome": "João Silva", "telefone": "(11) 98765-4321"}'
```

```json
{ "id": 1, "nome": "João Silva", "telefone": "11987654321" }
```

```bash
curl http://localhost:3000/contatos

curl -X PATCH http://localhost:3000/contatos/1 \
  -H "Content-Type: application/json" \
  -d '{"telefone": "1133334444"}'

curl -i -X DELETE http://localhost:3000/contatos/1
```

### Erros

| Status | Quando                                                                     |
| ------ | -------------------------------------------------------------------------- |
| `400`  | Corpo inválido, JSON malformado, `id` inválido ou `PATCH` sem nenhum campo |
| `404`  | Contato ou rota inexistente                                                |
| `500`  | Erro inesperado (o detalhe é registrado no log e não é exposto ao cliente) |

Formato de erro de validação:

```json
{
  "mensagem": "Dados inválidos.",
  "erros": [
    {
      "campo": "nome",
      "mensagem": "O nome deve conter ao menos duas palavras, cada uma com pelo menos 3 letras."
    }
  ]
}
```

## Regras de validação

**Nome** (regra do enunciado)

- Mínimo de duas palavras, cada uma com pelo menos 3 letras.
- Aceita acentos, hífen e apóstrofo (`José Ávila`, `Maria-Clara Souza`, `Joana D'Arc`).
- Números e outros símbolos não são aceitos.
- Espaços extras são removidos antes de salvar (`"  João   Silva "` vira `"João Silva"`).
- Máximo de 120 caracteres.
- Consequência da regra: `João da Silva` é recusado, porque `da` tem só 2 letras.

**Telefone** (o enunciado não define regra; adotei o formato brasileiro)

- DDD + número, com 10 (fixo) ou 11 (celular) dígitos.
- Aceita máscara com espaços, parênteses e hífen: `(11) 98765-4321`.
- É salvo e devolvido só com dígitos (`11987654321`), para manter um formato único no banco.

**PATCH**

- Atualização parcial: envie `nome`, `telefone` ou os dois. Cada campo enviado passa pela mesma validação do `POST`.
- Corpo sem nenhum dos dois campos responde `400`.

**id**

- Precisa ser um inteiro positivo; caso contrário responde `400` (e não `404`).

## Arquitetura

```
src/
├── app.ts                         # monta o Express (recebe dependências por parâmetro)
├── server.ts                      # composition root: cria pool, repositório e sobe o servidor
├── config/env.ts                  # leitura e validação das variáveis de ambiente
├── database/
│   ├── connection.ts              # pool do mysql2
│   ├── schema.ts                  # DDL da tabela
│   └── migrate.ts                 # script que aplica o schema
├── modules/contacts/
│   ├── contact.ts                 # entidade e tipos do domínio
│   ├── contact-name.ts            # regra de negócio do nome
│   ├── contact-phone.ts           # regra de negócio do telefone
│   ├── contact.schemas.ts         # validação da entrada HTTP (Zod)
│   ├── contact.repository.ts      # contrato (interface) do repositório
│   ├── mysql-contact.repository.ts# implementação MySQL do contrato
│   ├── contact.service.ts         # casos de uso
│   ├── contact.errors.ts          # erros do domínio
│   ├── contact.presenter.ts       # transforma a entidade na resposta da API
│   ├── contact.controller.ts      # adaptador HTTP
│   └── contact.routes.ts          # rotas
└── shared/
    ├── errors/app-error.ts        # erros de aplicação com status HTTP
    ├── http/error-handler.ts      # tratamento centralizado de erros e 404
    └── logger/logger.ts
```

Fluxo de uma requisição: `routes → controller → (schema valida) → service → repository → MySQL`, e na volta `entidade → presenter → JSON`.

### Como os princípios SOLID aparecem

- **S — Responsabilidade única:** cada arquivo tem um motivo para mudar. A regra do nome mora em `contact-name.ts`, a validação HTTP no schema, o SQL só no repositório e o formato da resposta só no presenter.
- **O — Aberto/fechado:** um novo tipo de erro estende `AppError` e passa a ser tratado pelo `errorHandler` sem alterá-lo.
- **L — Substituição de Liskov:** `MySqlContactRepository` e o `InMemoryContactRepository` dos testes cumprem o mesmo contrato e são intercambiáveis no `ContactService`.
- **I — Segregação de interfaces:** `ContactRepository` expõe apenas as operações que o serviço usa.
- **D — Inversão de dependência:** o `ContactService` depende da interface `ContactRepository`, não do MySQL. A implementação concreta só é escolhida no `server.ts`, e o `createApp` recebe o repositório por parâmetro, o que permite testar todas as rotas sem banco.

## Decisões técnicas

- **Código em inglês, contrato em português.** O código segue a convenção em inglês (`Contact`, `name`, `phone`), e a tradução para `nome`/`telefone` acontece só nas bordas: o schema converte a entrada e o presenter converte a saída.
- **Camada de saída (presenter).** A API nunca devolve a linha crua do banco: `created_at` e `updated_at` ficam internos.
- **`DELETE` responde `204` sem corpo.** O enunciado pede "mensagem de sucesso com status 204", mas a especificação HTTP não permite corpo em respostas `204`. Mantive o status pedido, e o próprio `204` é a confirmação de sucesso.
- **SQL seguro.** Todas as queries usam parâmetros (`?`); nenhum valor do usuário é concatenado no SQL.
- **Sem falhas silenciosas.** Variáveis de ambiente inválidas impedem a inicialização; a API testa a conexão com o banco antes de abrir a porta; erros inesperados são logados; os scripts terminam com código de saída `1` em caso de falha.
- **Encerramento gracioso.** Em `SIGTERM`/`SIGINT` o servidor para de aceitar conexões e fecha o pool do MySQL.
- **Docker escrito do zero.** Dockerfile multi-stage (build com dependências de desenvolvimento, imagem final só com as de produção, rodando como usuário sem privilégios), `entrypoint.sh` que aplica o schema e inicia a API, e Compose com healthcheck no MySQL.
- **Autenticação do MySQL 8.** O driver `mysql2` bloqueia por padrão o download da chave pública do servidor, porque sem TLS a chave pode ser trocada no caminho. A opção fica desligada por padrão e é ligada só no `.env` local via `DB_ALLOW_PUBLIC_KEY_RETRIEVAL`; em produção o certo é conectar com TLS.

## Testes e qualidade

```bash
npm test               # roda todos os testes
npm run test:coverage  # testes + relatório de cobertura
npm run typecheck      # checagem de tipos
npm run lint           # ESLint
npm run format         # Prettier
```

Os testes não precisam de banco:

- **Unidade:** regras de nome e telefone, schemas de entrada e `ContactService` (com repositório em memória).
- **Integração HTTP:** todas as rotas com Supertest, incluindo casos de erro (validação, JSON malformado, `id` inválido, contato inexistente, rota inexistente e erro inesperado `500`).
