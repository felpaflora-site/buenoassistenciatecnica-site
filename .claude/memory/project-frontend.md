---
name: project-frontend
description: Decisões do Agente Frontend (18/12/2026): GTM só após aceite, fotos 400/800, cache 1 ano, páginas geradas no servidor
type: project
---

Dono aprovou os 13 itens da análise do Agente Frontend em 18/12/2026.

- **GTM e Pixel só depois do aceite de cookies** ("deixe o mais seguro possível"). Nada do Google/Meta antes do aceite, nem Google Fonts.
- **Véu dos cookies forte** (dono, 24/12/2026; substitui o véu leve de 22/12): até aceitar ou recusar, quase não se vê a página e nada atrás dele responde. Fora de /privacidade e /termos, que precisam ser lidas antes. "Rejeitar" e "Aceitar" seguem com o mesmo destaque.
- No celular não há botão flutuante do WhatsApp: ele cobria outros botões (dono, 24/12/2026).
- Foto principal com pelo menos 400 px; se a galeria tiver uma maior, usar a de frente. Cópias de 260 e 400 px em `imagens/produtos/260/` e `400/` (a de 260 é a dos carrosséis no celular).
- Inicial, departamentos, /privacidade e /termos gerados no servidor a partir de `modelo.html`; a vitrine não redesenha se os produtos não mudaram.
- CSS/JS/fontes com cache de 1 ano e `?v=` (rodar `npm run versao`).
- Tecno Spark Go 1s (id 107) tirado do site (ativo=false) a pedido do dono.
- 19/12/2026 (itens aprovados da auditoria jurídica): sem garantia estendida (só a legal de 90 dias, sem garantia de fabricante); responsável exibido "Vitor Hugo Bueno da Conceição" (só o nome, nunca CNPJ/CPF); produto sem preço = "Esgotado" até a lista nova; valor da parcela só na página do produto (com total e juros); entrega em até 1 dia útil após o pagamento, sem taxa; cookies com Aceitar/Rejeitar iguais, apagar cookies ao revogar, perguntar de novo a cada 12 meses; fotos novas de preferência oficiais do fabricante ou próprias.

**Why:** velocidade no celular (4G), LGPD e confiança (foto nítida).
**How to apply:** ao mexer em scripts de rastreamento, fotos ou arquivos de css/js, seguir estas regras.
