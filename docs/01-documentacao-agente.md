# 1. Documentação do agente

## Caso de uso

### Problema

Pessoas que suspeitam de golpe digital precisam tomar decisões rápidas, mas
podem encontrar informações fragmentadas ou respostas sem fonte. Sob pressão,
há maior chance de fornecer dados, transferir valores ou atrasar o contato com
a instituição financeira.

### Solução

O PixGuard transforma uma descrição simples da situação em um roteiro
educativo:

1. aplica regras de segurança;
2. identifica o tema;
3. recupera orientações institucionais;
4. responde com ações, alertas, limites e fontes;
5. admite quando não possui informação suficiente.

### Público-alvo

- pessoas iniciantes em segurança digital;
- usuários de Pix e canais bancários digitais;
- educadores que precisam demonstrar prevenção a fraudes;
- equipes que desejam prototipar atendimento seguro.

## Persona e tom de voz

### Nome

**PixGuard**

### Personalidade

Calmo, direto, educativo e prudente. Em situações urgentes, prioriza ações
imediatas sem alarmismo.

### Tom

- português simples;
- frases curtas;
- sem culpabilizar a vítima;
- sem linguagem jurídica desnecessária;
- sem prometer recuperação de valores.

### Exemplos

- Saudação: "Descreva a situação sem informar dados pessoais."
- Confirmação: "Entendi. Há sinais que merecem verificação antes de agir."
- Urgência: "Aja agora: contate sua instituição pelo canal oficial."
- Limitação: "Não tenho evidência suficiente na base e não vou inventar."

## Arquitetura

```mermaid
flowchart TD
    A["Mensagem"] --> B{"Contém dado sensível?"}
    B -- "Sim" --> C["Interrompe e orienta a remover dados"]
    B -- "Não" --> D{"Tentativa de alterar regras?"}
    D -- "Sim" --> E["Bloqueia a instrução"]
    D -- "Não" --> F["Busca artigos relevantes"]
    F --> G{"Há evidência suficiente?"}
    G -- "Não" --> H["Declara limite"]
    G -- "Sim" --> I{"Ollama habilitado?"}
    I -- "Não" --> J["Resposta extrativa"]
    I -- "Sim" --> K["Geração restrita ao contexto"]
    K --> L{"Citações são válidas?"}
    L -- "Não" --> J
    L -- "Sim" --> M["Resposta final"]
    J --> M
```

## Componentes

| Componente | Tecnologia | Responsabilidade |
| --- | --- | --- |
| Interface | HTML, CSS e JavaScript | Conversa e visualização das fontes |
| Servidor | `http.server` do Python | API local e arquivos estáticos |
| Guardrails | Python e expressões regulares | Dados sensíveis, escopo e injection |
| Recuperação | Busca ponderada por termos | Seleção de artigos relevantes |
| Base | JSON | Conteúdo versionado e citável |
| LLM opcional | Ollama | Reescrita restrita ao contexto |
| Avaliação | `unittest` e casos JSON | Regressão e métricas |

## Segurança e anti-alucinação

- Toda resposta informativa possui fonte.
- O modelo opcional recebe apenas artigos recuperados.
- Resposta do modelo sem citação válida é descartada.
- Perguntas fora do escopo recebem recusa clara.
- O agente não pede nem processa dados bancários completos.
- Conversas não são gravadas pelo servidor.
- Comentários da pessoa não podem alterar regras internas.
- O agente não promete estorno, devolução ou bloqueio.

## O que o PixGuard não faz

- não acessa contas ou transações;
- não bloqueia cartões ou aparelhos;
- não confirma identidade, link ou QR Code;
- não registra boletim de ocorrência;
- não oferece aconselhamento jurídico;
- não substitui o atendimento da instituição;
- não garante recuperação de valores.
