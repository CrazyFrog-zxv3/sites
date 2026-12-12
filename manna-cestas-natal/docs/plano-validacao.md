# Plano de validação e liberação | Mannas Cestas
**Revisão:** 11/12/2026

## Critérios de aceite

| ID | Critério | Como verificar | Estado |
|---|---|---|---|
| UX-01 | Navegação por âncoras | Todos os 13 links internos apontam para IDs existentes | PASS |
| UX-02 | Menu mobile acessível | Abrir/fechar; `aria-expanded` alterna true/false e navegação fecha o menu | PASS |
| CAT-01 | Catálogo sem filtros | Chromium: zero controles de filtro | PASS |
| CAT-02 | Seis espaços editáveis | Chromium: seis cards e seis placeholders | PASS |
| CAT-03 | Sem preço ou produto inventado | Inspecionar textos e dados | STATIC_REVIEW |
| CAT-04 | Foto inválida/ausente | URL com protocolo inválido bloqueada; arquivo ausente volta ao placeholder | PASS |
| CTA-01 | Instagram | Abrir e conferir o perfil informado | NOT_RUN |
| CTA-02 | Contato flutuante | Conferir destino existente sem alterar o número | STATIC_REVIEW |
| RWD-01 | Celular | Chromium em 360 px e 390 px, sem overflow horizontal | PASS |
| RWD-02 | Tablet/desktop | Chromium em 768 px, 1365 px e 1440 px, sem overflow horizontal | PASS |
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

## Evidência da validação técnica — 11/12/2026

- Clone limpo do branch principal do GitHub.
- `node --check`: `app.js`, `config.js` e `products.js` sem erros de sintaxe.
- `git diff --check`: sem erros de whitespace no clone verificado.
- Chromium: larguras 360, 390, 768, 1365 e 1440 px; seis cards, seis placeholders, nenhum filtro, nenhum overflow horizontal e nenhum erro JavaScript de página.
- Menu mobile: abertura e fechamento confirmados, com atualização de `aria-expanded` e fechamento ao navegar.
- Todos os 13 links internos resolvem para elementos existentes.
- Teste de robustez: caminho de imagem com protocolo inválido não foi renderizado; imagem local inexistente acionou fallback visual.
- O destino do Instagram, o destino do botão flutuante de WhatsApp, auditoria WCAG, teclado completo e performance de rede não foram testados nesta rodada.
- A validação foi feita em Chromium no ambiente de teste; ainda não equivale a teste em aparelho físico nem a publicação em produção.


## Revalidação do catálogo — 12/12/2026

Fonte: `catalogo_cestas_completo-v2.zip`, recebido na página Notion “Arquivos do meu celular”. SHA-256: `50df7bb1fa28ef72770ccda815f4ad23760adb409068f388dfe14be6af9c2228`. O ZIP continha CSV, JSON, TXT e 14 imagens JPG; inventário e CRC do ZIP foram lidos sem executar arquivos.

| Requisito | Evidência | Estado |
|---|---|---|
| 14 produtos cadastrados | `products.js`: 14 IDs únicos, nomes, preços, descrições e caminhos | PASS |
| 14 imagens presentes | Arquivos JPG locais em `assets/cestas/` | PASS |
| Imagens carregam | Playwright Chromium, imagens lazy carregadas e decodificadas | PASS |
| Responsividade | Viewports 360, 390, 768 e 1365 px; sem overflow horizontal | PASS |
| JavaScript | Sem erros de página nos quatro viewports | PASS |
| Contatos | WhatsApp e Instagram preservados | PASS |
| Valores comerciais | Transcritos do ZIP; confirmação atual pela proprietária ainda necessária | PENDING |
| Teste físico em celular | Não executado nesta revisão | NOT RUN |

A revalidação substitui os seis placeholders por 14 produtos. O catálogo não possui filtros. O preço “Sacolas” é exibido como “A partir de R$ 56,00”, conforme o arquivo de origem.
