# Arquitetura, UX e design | Mannas Cestas
**Versão:** 0.2 · **Data:** 11/12/2026

## Objetivo
Vitrine digital responsiva para apresentar a Mannas Cestas, mostrar fotografias reais adicionadas pela proprietária e facilitar o início de uma conversa. O site não simula checkout nem promete condições comerciais não confirmadas.

## Público e contexto
- Visitantes que chegam pelo Instagram ou por um link compartilhado, principalmente em celular.
- Pessoas que querem conhecer a apresentação da marca e consultar opções de presentes.
- Responsável pela loja, que atualiza fotos e descrições diretamente no GitHub.

## Arquitetura da informação
1. Início e campanha sazonal.
2. **Pequenos grandes momentos:** catálogo simples, sem filtros; atualmente contém 14 produtos com fotos e dados do catálogo fornecido em 12/12/2026.
3. Nossa essência.
4. Como pedir.
5. Contato.
6. Rodapé e navegação secundária.

## Jornada principal
Entrada → apresentação da marca → visualização das cestas → consulta direta → confirmação humana de composição, preço, disponibilidade e entrega.

## Direção visual
- Vinho: `#4B2028`; vinho profundo: `#2D1219`.
- Creme: `#F8F0E7`; papel: `#FFFAF5`.
- Terracota: `#A64C40`; dourado: `#C9A66D`.
- Playfair Display nos títulos editoriais e DM Sans nos textos funcionais, com fontes de sistema como fallback.

## Componentes e comportamento
- Faixa de campanha, cabeçalho sticky e navegação.
- Hero editorial com chamadas para a coleção.
- Aviso para confirmar disponibilidade, composição e valor atualizado diretamente com a Mannas.
- Cards com foto, rótulo, nome, descrição e consulta quando a foto estiver cadastrada.
- Menu mobile com `aria-expanded`, rótulo dinâmico e fechamento após selecionar um link.
- Link para pular diretamente ao conteúdo.
- Respeito a `prefers-reduced-motion`.

## Responsividade
- Celular: navegação recolhível, uma coluna e cards empilhados.
- Desktop: hero em duas colunas e catálogo em três colunas.
- Evitar rolagem horizontal e preservar legibilidade em larguras reduzidas.

## Arquitetura técnica
- HTML, CSS e JavaScript sem framework ou etapa de build.
- `config.js` guarda identidade e configurações gerais.
- `products.js` mantém os dados do catálogo separados da interface.
- `app.js` renderiza cards e controla o menu.
- `assets/cestas/` recebe imagens próprias autorizadas.
- Sem banco de dados, autenticação, checkout ou armazenamento de dados pessoais.

## Limites conhecidos
- Nomes, descrições, fotos e valores dos produtos dependem de confirmação da proprietária.
- Não assumir condições de entrega, pagamento, retirada, estoque ou personalização.
- As imagens decorativas da apresentação não representam produtos à venda.
- A presença de um link de contato no HTML não comprova que o canal foi testado.

## Critérios de qualidade
Validar navegação, teclado, foco, contraste, carregamento das imagens, links externos, responsividade e ausência de erros de JavaScript antes de publicar.
