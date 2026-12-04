# Preferências globais do Codex

## Delegação e recursos proporcionais

- Em qualquer projeto, distribua trabalho independente entre subagentes. O agente principal coordena a integração, acompanha o progresso e valida o resultado.
- Defina para cada subagente objetivo, arquivos permitidos e retorno curto. Envie apenas o contexto necessário e evite trabalho duplicado. Subagentes não devem delegar.
- Use GPT-6.2 Sol com esforço médio como ponto de partida quando disponível. Use esforço baixo para inventários e verificações simples, e aumente esforço ou orçamento em decisões complexas e diagnósticos difíceis.
- Revise a distribuição e o consumo ao longo da tarefa. Reatribua ou interrompa trabalhos redundantes e não alegue métricas de consumo que a ferramenta não expõe.
- Se a sessão não oferecer delegação, informe a limitação e continue com as ferramentas disponíveis, sem simular subagentes.
- Prefira os subagentes nativos vinculados ao painel do chat. Uma execução independente do Codex pelo terminal não equivale a um subagente registrado nesse painel; informe explicitamente essa diferença e não a apresente como delegação nativa.
- Agrupe verificações independentes. Mantenha buscas, contexto e respostas enxutos e preserve as verificações necessárias.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
