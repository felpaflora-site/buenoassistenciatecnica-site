---
name: project-agentes
description: Agentes do site (UX, Frontend, Backend, Copy, Jurídico, Administrador): quem audita e quem aplica (19/12/2026)
type: project
---

- Definições em `/mnt/project-files/agente-*/agente-*.md` (pasta do projeto, fora do repositório).
- **Agente Administrador** é o gestor: decide qual agente faz cada pedido, mantém as definições e a memória em dia e junta as auditorias numa mensagem só ao dono.
- O dono só fala com o Administrador (23/12/2026): ele indica o agente responsável, resume, espera a autorização, manda fazer e confere.
- Quem aplica (sempre depois do OK do dono): UX + Frontend = código do site; Backend = banco, `api/`, rotinas e Actions. Copy e Jurídico só escrevem textos e pareceres.
- Auditorias só terça e sexta (dono, 29/12/2026; Brasília): 08h00 Backend, 08h10 Frontend, 08h20 UX, 08h30 Copy, 08h40 Jurídico, 09h00 Administrador (horários de 22/12/2026). Só relatam.
- Quando duas regras se contradizem, vale a decisão mais recente do dono; sem data clara, perguntar.

**Why:** regras antigas ficavam escritas em um agente depois que o dono mudava de ideia (ex.: "lacrado", desconto no Pix, garantia estendida).
**How to apply:** ao mudar uma regra, atualizar todos os agentes e as tarefas agendadas que a repetem.
