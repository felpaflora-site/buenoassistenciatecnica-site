---
name: project-frontend
description: Decisões do Agente Frontend (18/12/2026): GTM só após aceite, fotos 400/800, cache 1 ano, páginas geradas no servidor
type: project
---

Dono aprovou os 13 itens da análise do Agente Frontend em 18/12/2026.

- **GTM e Pixel só depois do aceite de cookies** ("deixe o mais seguro possível"). Nada do Google/Meta antes do aceite, nem Google Fonts.
- Foto principal com pelo menos 400 px; se a galeria tiver uma maior, usar a de frente. Cópias de 400 px em `imagens/produtos/400/`.
- Inicial, departamentos, /privacidade e /termos gerados no servidor a partir de `modelo.html`; a vitrine não redesenha se os produtos não mudaram.
- CSS/JS/fontes com cache de 1 ano e `?v=` (rodar `npm run versao`).
- Tecno Spark Go 1s (id 107) tirado do site (ativo=false) a pedido do dono.

**Why:** velocidade no celular (4G), LGPD e confiança (foto nítida).
**How to apply:** ao mexer em scripts de rastreamento, fotos ou arquivos de css/js, seguir estas regras.
