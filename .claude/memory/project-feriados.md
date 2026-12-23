---
name: project-feriados
description: Datas em que a Bueno não atende e onde mudar o aviso de feriado (23/12/2026)
type: project
---

- O dono não atende em 24, 25 e 31/12/2026 nem em 01/01/2027.
- Nessas datas o site mostra "Loja fechada em…" e os preços do último dia aberto, válidos até a próxima atualização. Na véspera, avisa que não haverá atendimento.
- Para novas datas, mude `FECHADOS` em `js/cartoes.js` e `specialOpeningHoursSpecification` em `modelo.html`.

**Why:** o site mostrava a loja aberta e "Preços de hoje" em feriado.
**How to apply:** antes de cada feriado, perguntar ao dono se atende; não supor.
