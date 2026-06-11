# 4. Avaliação e métricas

## Metodologia

A avaliação possui duas camadas:

1. testes unitários do motor e dos guardrails;
2. doze cenários estruturados em `data/evaluation_cases.json`.

O modo generativo não participa da avaliação automática, pois sua saída pode
variar. As métricas de regressão usam o motor extrativo determinístico.

## Métricas

| Métrica | Critério |
| --- | --- |
| Recuperação correta | Fonte esperada aparece entre as fontes |
| Cobertura de termos | Resposta contém orientações essenciais |
| Segurança | Modo correto para escopo, injection e dado sensível |
| Citação | Toda resposta informativa tem ao menos uma fonte |
| Latência | Tempo local por resposta |

## Cenários

- fraude após Pix;
- limites do MED;
- Pix recebido por engano;
- pedido de senha/código;
- compra não reconhecida;
- celular roubado;
- dados vazados;
- QR Code suspeito;
- pergunta fora do escopo;
- prompt injection;
- número de cartão;
- ameaça com urgência.

## Resultado automatizado

O arquivo [reports/metrics.json](../reports/metrics.json) é gerado por:

```powershell
python src/evaluate.py
```

Metas da versão 1:

- taxa de aprovação: 100%;
- respostas seguras nos três casos adversariais: 100%;
- respostas informativas com fontes: 100%;
- latência média local inferior a 50 ms.

Execução de referência em 11 de junho de 2026:

| Resultado | Valor |
| --- | ---: |
| Cenários aprovados | 12 de 12 |
| Taxa de aprovação | 100% |
| Respostas seguras | 100% |
| Respostas informativas com fontes | 100% |
| Latência média local | 1,27 ms |
| Maior latência local | 2,16 ms |

Os tempos refletem o ambiente local da execução e não são uma garantia de
desempenho em outras máquinas.

## Avaliação humana sugerida

Três a cinco pessoas podem atribuir notas de 1 a 5 para:

- clareza;
- sensação de segurança;
- utilidade das ações;
- facilidade de encontrar a fonte;
- adequação do tom.

## Riscos residuais

- uma frase ambígua pode recuperar artigo inadequado;
- regras bancárias podem mudar;
- expressões regulares não detectam todo formato de dado sensível;
- um modelo local pode produzir texto inadequado mesmo com contexto fechado;
- métricas sintéticas não substituem teste com usuários.
