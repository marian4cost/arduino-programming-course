# Preferências globais do Codex

## Delegação e recursos proporcionais

- Em qualquer projeto, distribua trabalho independente entre subagentes. O agente principal coordena a integração, acompanha o progresso e valida o resultado.
- Defina para cada subagente objetivo, arquivos permitidos e retorno curto. Envie apenas o contexto necessário e evite trabalho duplicado. Subagentes não devem delegar.
- Ajuste automaticamente a delegação a cada tarefa, escolhendo modelo, esforço, quantidade de subagentes e tamanho do contexto proporcionais à complexidade, ao risco e à incerteza.
- Para tarefas simples, use o modelo mais econômico adequado entre os disponíveis, esforço baixo e contexto enxuto. Para tarefas intermediárias, use GPT-6.2 Sol com esforço médio como referência quando disponível. Para tarefas complexas, aumente o esforço e use um modelo mais capaz quando necessário.
- Reavalie esses recursos durante a execução: aumente-os diante de dificuldades reais, reduza-os nas etapas simples e evite agentes ociosos ou trabalho duplicado. Monitore consumo e progresso pelas métricas disponíveis, sem inventar números ou prometer economia exata.
- Revise a distribuição e o consumo ao longo da tarefa. Reatribua ou interrompa trabalhos redundantes e não alegue métricas de consumo que a ferramenta não expõe.
- Use os subagentes nativos vinculados ao painel do chat para delegar trabalho independente.
- Agrupe verificações independentes. Mantenha buscas, contexto e respostas enxutos e preserve as verificações necessárias.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
