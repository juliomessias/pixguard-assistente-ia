# 2. Base de conhecimento

## Estratégia

A base foi criada em JSON para ser pequena, auditável e fácil de atualizar.
Cada artigo contém:

- identificador estável;
- título;
- palavras-chave;
- resumo;
- ações recomendadas;
- ações a evitar;
- limitações;
- instituição, título e URL da fonte.

## Fontes

| ID relacionado | Instituição | Uso |
| --- | --- | --- |
| PG-001, PG-003, PG-005, PG-006, PG-007 | CERT.br | Prevenção, reação e preservação de evidências |
| PG-002, PG-008 | Banco Central | Cuidados específicos do Pix |
| PG-004 | Banco Central | Escopo e limites do MED |
| PG-009 | ANPD | Segurança de credenciais e dados |

## Curadoria

Critérios usados:

1. autoria institucional;
2. acesso público;
3. relação direta com o caso de uso;
4. linguagem que possa ser convertida em ação;
5. presença de limites que reduzam excesso de confiança.

## Integração

O arquivo `data/knowledge_base.json` é carregado uma vez na inicialização. A
busca:

1. normaliza acentos e pontuação;
2. extrai termos relevantes;
3. combina rotas de urgência, palavras-chave, título e conteúdo;
4. ordena os artigos por pontuação;
5. envia no máximo dois artigos para a resposta.

O método reduz o contexto e facilita rastrear de onde cada orientação veio.

## Exemplo de contexto recuperado

```json
{
  "id": "PG-004",
  "title": "Mecanismo Especial de Devolução do Pix",
  "summary": "O MED é um mecanismo do Pix para tentar recuperar recursos...",
  "limitations": "A devolução depende da análise do caso e da existência de recursos."
}
```

## Atualização

O campo `version` registra a data da curadoria. Antes de uma nova versão:

- abrir todas as fontes;
- verificar mudanças de prazo, escopo ou procedimento;
- atualizar artigos e testes;
- executar `python src/evaluate.py`;
- revisar manualmente os casos críticos.

## Privacidade

Não há base de clientes, transações reais ou identificadores pessoais. Os casos
de avaliação são perguntas fictícias e não contêm dados bancários válidos.
