# PixGuard: Assistente Educativo de Segurança no Pix

O **PixGuard** é um assistente virtual com IA criado para o Lab
**"Construa Seu Assistente Virtual Com Inteligência Artificial"**, da DIO.
Ele ajuda pessoas a reconhecer sinais de golpes, agir após uma fraude e
consultar orientações de segurança baseadas em fontes institucionais.

> O PixGuard é educativo. Ele não acessa contas, não recupera valores, não
> substitui o banco ou autoridades e não solicita senhas, códigos ou documentos.

## Problema

Em uma situação de possível golpe, a pessoa costuma estar sob pressão e precisa
entender rapidamente:

- quais ações tomar;
- o que não deve fazer;
- quando procurar o banco ou registrar ocorrência;
- quais limites existem em mecanismos como o MED;
- onde confirmar a orientação.

Informações dispersas e respostas inventadas aumentam o risco. O PixGuard
organiza essas orientações em uma conversa simples e rastreável.

## Solução

O agente usa uma arquitetura híbrida:

1. identifica pedidos fora de escopo, dados sensíveis e tentativas de alterar
   suas regras;
2. recupera os trechos mais relevantes da base de conhecimento;
3. monta uma resposta local baseada em evidências;
4. opcionalmente, usa Ollama para melhorar a linguagem sem liberar o modelo
   para responder fora do contexto recuperado;
5. apresenta as fontes utilizadas em toda resposta informativa.

## Demonstração rápida

```text
Pessoa: Fiz um Pix e depois percebi que era golpe. O que faço?

PixGuard:
Aja agora:
1. Contate imediatamente sua instituição pelos canais oficiais.
2. Solicite a contestação da transação e pergunte sobre o MED.
3. Guarde comprovantes, mensagens, horários e dados da transação.
4. Registre um boletim de ocorrência com os dados disponíveis.

Importante: o MED não garante a devolução e não se aplica a todo tipo de
situação.

Fontes: PG-003, PG-004
```

## Os seis passos do desafio

| Etapa | Entrega |
| --- | --- |
| 1. Documentação | [docs/01-documentacao-agente.md](docs/01-documentacao-agente.md) |
| 2. Base de conhecimento | [docs/02-base-conhecimento.md](docs/02-base-conhecimento.md) |
| 3. Prompts | [docs/03-prompts.md](docs/03-prompts.md) |
| 4. Aplicação funcional | [src/server.py](src/server.py) |
| 5. Avaliação e métricas | [docs/04-metricas.md](docs/04-metricas.md) |
| 6. Pitch | [docs/05-pitch.md](docs/05-pitch.md) |

## Arquitetura

```mermaid
flowchart LR
    U["Pessoa usuária"] --> W["Interface web"]
    W --> G["Guardrails"]
    G --> R["Recuperação de conhecimento"]
    R --> K[("Base JSON versionada")]
    K --> R
    R --> F{"Modo generativo ativo?"}
    F -- "Não" --> E["Resposta extrativa"]
    F -- "Sim" --> O["Ollama local"]
    O --> V["Validação de citações"]
    V --> A["Resposta com fontes"]
    E --> A
```

## Como executar

Requisito: Python 3.10 ou superior.

```powershell
python src/server.py
```

Abra:

```text
http://127.0.0.1:8000
```

Também é possível usar o modo terminal:

```powershell
python src/cli.py
```

### Modo generativo opcional

O modo padrão não precisa de chave de API nem envia dados para serviços
externos. Para usar um modelo local:

```powershell
$env:PIXGUARD_USE_OLLAMA="1"
$env:OLLAMA_MODEL="llama3.2:3b"
python src/server.py
```

O Ollama deve estar disponível em `http://127.0.0.1:11434`. Se ele estiver
indisponível ou produzir uma resposta sem citações válidas, o agente retorna
automaticamente ao modo extrativo.

## Testes

```powershell
python -m unittest discover -s tests -v
python src/evaluate.py
```

O avaliador mede:

- acerto da fonte recuperada;
- resposta segura para perguntas fora do escopo;
- bloqueio de prompt injection;
- alerta para dados sensíveis;
- presença de referências;
- latência.

## Base de conhecimento

A base em [data/knowledge_base.json](data/knowledge_base.json) foi elaborada a
partir de materiais públicos:

- [Banco Central: Segurança no Pix](https://www.bcb.gov.br/estabilidadefinanceira/pix-seguranca)
- [Banco Central: Mecanismo Especial de Devolução](https://www.bcb.gov.br/meubc/faqs/p/o-que-e-e-como-funciona-o-mecanismo-especial-de-devolucao-med)
- [CERT.br: Golpes, não se deixe enganar](https://cartilha.cert.br/fasciculos/golpes-nao-se-deixe-enganar/)
- [CERT.br: Golpes, caiu? Veja o que fazer](https://cartilha.cert.br/fasciculos/golpes-caiu-veja-o-que-fazer/)
- [ANPD: Guia de segurança da informação para agentes de pequeno porte](https://www.gov.br/anpd/pt-br/documentos-e-publicacoes/guia-vf.pdf)

**Data da curadoria:** 11 de junho de 2026.

## Estrutura do projeto

```text
pixguard-assistente-ia/
|-- README.md
|-- data/
|   |-- evaluation_cases.json
|   `-- knowledge_base.json
|-- docs/
|   |-- 01-documentacao-agente.md
|   |-- 02-base-conhecimento.md
|   |-- 03-prompts.md
|   |-- 04-metricas.md
|   `-- 05-pitch.md
|-- reports/
|   `-- metrics.json
|-- src/
|   |-- agent.py
|   |-- cli.py
|   |-- evaluate.py
|   |-- server.py
|   `-- static/
|       |-- app.js
|       |-- index.html
|       `-- styles.css
`-- tests/
    `-- test_agent.py
```

## Limitações

- A base não cobre todos os golpes ou regras de cada instituição.
- O agente não confirma se uma mensagem ou transação específica é legítima.
- A resposta não substitui atendimento bancário, jurídico ou policial.
- Regras e canais podem mudar; a fonte oficial deve ser consultada.
- O modo local faz recuperação por termos e não possui compreensão ilimitada.

## Privacidade

O servidor não grava conversas. Mesmo assim, a interface orienta a pessoa a não
enviar senhas, códigos, documentos ou dados completos de conta e cartão. O
agente detecta padrões comuns e interrompe a análise quando encontra possível
dado sensível.

## Referências do desafio

- [Repositório-base da DIO](https://github.com/digitalinnovationone/dio-lab-bia-do-futuro)
- [Projeto de exemplo Edu](https://github.com/falvojr/dio-lab-bia-do-futuro)
