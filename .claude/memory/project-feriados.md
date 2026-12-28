---
name: project-feriados
description: Datas em que a Bueno não atende e onde mudar o aviso de feriado (23/12/2026)
type: project
---

- O dono não atende em 24, 25 e 31/12/2026 nem em 01/01/2027.
- Nessas datas o site mostra "Loja fechada em…" e os preços do último dia aberto, válidos até a próxima atualização. Na véspera, avisa que não haverá atendimento.
- O alerta com OK (`iniciarAlerta` em `js/cartoes.js`, dias em `ALERTA_DIAS`) aparece em todas as páginas depois da escolha dos cookies e diz quando sai a entrega (dono, 24/12/2026).
- Com o alerta aberto, o palco e os carrosséis ficam parados (classe `alerta-aberto` no `<html>`). Depois do Natal ele diz só "Ano Novo".
- Fim de semana: a faixa "Loja fechada" diz "Preços de sábado, dd/mm: valem para pedidos feitos até a atualização de segunda" (aprovado pelo dono em 28/12/2026).
- Para novas datas, mude `FECHADOS` em `js/cartoes.js` e `specialOpeningHoursSpecification` em `modelo.html`.

**Why:** o site mostrava a loja aberta e "Preços de hoje" em feriado.
**How to apply:** antes de cada feriado, perguntar ao dono se atende; não supor.
