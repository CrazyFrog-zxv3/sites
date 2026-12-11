# Plano de validação e liberação | Mannas Cestas
**Revisão:** 11/12/2026

## Critérios de aceite

| ID | Critério | Como verificar | Estado |
|---|---|---|---|
| UX-01 | Navegação por âncoras | Abrir os links do menu e conferir os destinos | NOT_RUN |
| UX-02 | Menu mobile acessível | Abrir/fechar e conferir `aria-expanded` e rótulo | NOT_RUN |
| CAT-01 | Catálogo sem filtros | Confirmar que não existem controles de filtro | STATIC_REVIEW |
| CAT-02 | Seis espaços editáveis | Conferir os seis cards e caminhos de imagem | STATIC_REVIEW |
| CAT-03 | Sem preço ou produto inventado | Inspecionar textos e dados | STATIC_REVIEW |
| CAT-04 | Foto inválida/ausente | Testar fallback visual e texto alternativo | NOT_RUN |
| CTA-01 | Instagram | Abrir e conferir o perfil informado | NOT_RUN |
| CTA-02 | Contato flutuante | Conferir destino existente sem alterar o número | STATIC_REVIEW |
| RWD-01 | Celular | Testar 360 px e 390 px | NOT_RUN |
| RWD-02 | Tablet/desktop | Testar 768 px e 1440 px | NOT_RUN |
| A11Y-01 | Teclado e foco | Percorrer controles por teclado | NOT_RUN |
| A11Y-02 | Contraste | Executar auditoria WCAG | NOT_RUN |
| PERF-01 | Carregamento | Inspecionar rede, imagens e layout shift | NOT_RUN |
| SEO-01 | Metadados | Conferir título, descrição e idioma | STATIC_REVIEW |
| SEC-01 | Sem segredos | Revisar arquivos públicos | STATIC_REVIEW |

## Pendências de conteúdo
- Inserir fotos reais autorizadas.
- Substituir os textos genéricos dos seis espaços por nomes e descrições confirmados.
- Confirmar preços, composições, disponibilidade, pagamento, entrega, retirada e horários antes de anunciar essas informações.
- Revisar todos os canais comerciais e seus destinos.

## Liberação
O código pode ser revisado como uma vitrine estática, mas não deve ser anunciado como catálogo comercial completo enquanto os dados reais e as fotos não forem inseridos e aprovados. Publicação em hospedagem exige autorização explícita do responsável.
