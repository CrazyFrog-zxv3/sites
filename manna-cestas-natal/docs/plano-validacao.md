# Plano de validação e liberação

## Critérios de aceite

| ID | Critério | Como verificar | Estado |
|---|---|---|---|
| UX-01 | Navegação por âncoras | Abrir cada item do menu e verificar destino | NOT_RUN |
| UX-02 | Menu mobile acessível | Testar abrir/fechar e aria-expanded | STATIC_REVIEW |
| CAT-01 | Filtros do catálogo | Testar todos, natal, café e personalizados | STATIC_REVIEW |
| CAT-02 | Catálogo configurável | Adicionar item em products.js | STATIC_REVIEW |
| CAT-03 | Sem preço inventado | Inspecionar interface e dados | STATIC_REVIEW |
| CTA-01 | Consulta por Instagram | Abrir link e conferir perfil | NOT_RUN |
| CTA-02 | WhatsApp configurável | Informar número comercial confirmado e testar wa.me | NOT_RUN |
| RWD-01 | Mobile 360/390px | Testar em navegador real | NOT_RUN |
| RWD-02 | Tablet/desktop | Testar 768px e 1440px | NOT_RUN |
| A11Y-01 | Teclado e foco | Percorrer links e botões por teclado | NOT_RUN |
| A11Y-02 | Contraste | Executar auditoria WCAG | NOT_RUN |
| PERF-01 | Imagens e carregamento | Inspecionar rede, tamanhos e layout shift | NOT_RUN |
| SEO-01 | Título e descrição | Inspecionar metadados | STATIC_REVIEW |
| SEC-01 | Sem segredos | Revisar arquivos e histórico | STATIC_REVIEW |

## Riscos e pendências
- Conteúdo de catálogo é demonstrativo.
- Fotografias externas são temporárias e precisam de validação de licença/uso antes de campanha comercial.
- Instagram informado pelo responsável, ainda sem teste de destino nesta etapa.
- WhatsApp, preços, entrega, pagamento e estoque aguardam dados reais.
- Nenhum deploy ou publicação foi realizado.

## Liberação
Não divulgar como loja pronta para receber pedidos até:
1. Substituir catálogo demonstrativo por produtos aprovados.
2. Confirmar canal comercial e testar o fluxo de contato.
3. Confirmar preços, composição, disponibilidade, entrega, retirada e pagamento.
4. Substituir imagens temporárias por fotos próprias autorizadas ou assets licenciados.
5. Executar a matriz de testes e registrar evidências.
6. Autorizar explicitamente a publicação do site.