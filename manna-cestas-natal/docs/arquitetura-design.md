# Arquitetura, UX e design | Manna Cestas
**Versão:** 0.1 · **Data:** 11/12/2026

## Objetivo
Criar uma vitrine de presentes mobile-first que ajude visitantes a descobrir inspirações e iniciar uma conversa de encomenda, sem simular checkout ou prometer dados comerciais ainda não confirmados.

## Público e contexto
- Visitante em celular vindo de Instagram, busca ou link compartilhado.
- Pessoa que precisa entender rapidamente o estilo do presente e consultar disponibilidade.
- Proprietária que precisa manter produtos, fotos e contatos atualizados sem editar lógica complexa.

## Arquitetura da informação
1. Início / campanha Natal 2026.
2. Coleção / catálogo com filtros.
3. Nossa essência / apresentação institucional.
4. Como pedir / três passos de atendimento.
5. Contato / Instagram e canais a confirmar.
6. Rodapé / região e navegação secundária.

## Jornada principal
Entrada → campanha → inspiração/categoria → consulta → confirmação humana → pagamento/entrega fora do site.

## Design system

### Cores
- Burgundy: #4B2028 (marca, títulos e ações).
- Burgundy Deep: #2D1219 (rodapé e áreas institucionais).
- Wine Soft: #70434A (estados secundários).
- Cream: #F8F0E7 (fundos quentes).
- Paper: #FFFAF5 (superfície).
- Terracotta: #A64C40 (ênfase sazonal).
- Gold: #C9A66D (detalhes e divisores).
- Ink: #302522; muted: #72766D.

### Tipografia
- Playfair Display: títulos editoriais.
- DM Sans: corpo, controles e metadados.
- Fallbacks serif/sans locais.

### Componentes
- Faixa de campanha.
- Cabeçalho sticky e menu colapsável no mobile.
- Hero editorial com CTA.
- Aviso de catálogo em atualização.
- Filtros por categoria.
- Cards de produto com foto, categoria, descrição e link de consulta.
- Seção de história, passos, CTA sazonal, contato e rodapé.
- Atalho flutuante de contato.

## Responsividade
- Mobile: uma coluna, menu recolhível, cards em coluna, botões grandes.
- Tablet: duas ou três colunas conforme espaço.
- Desktop: hero em duas colunas, catálogo em três colunas.
- Respeitar prefers-reduced-motion e permitir navegação por teclado.

## Comportamentos e estados
- Filtros atualizam os cards e aria-pressed.
- Menu atualiza aria-expanded e fecha ao navegar.
- Catálogo vazio apresenta mensagem.
- WhatsApp só é usado quando um número válido for configurado; sem ele, consulta direciona ao Instagram.
- Produtos demonstrativos são claramente identificados e não mostram preços.
- Erros de imagem mantêm texto e conteúdo acessíveis.

## Decisões técnicas
- HTML, CSS e JavaScript sem framework/build step: adequado para uma vitrine estática pequena.
- Catálogo separado em products.js e dados institucionais em config.js.
- Publicação estática compatível com GitHub Pages ou hospedagem equivalente, após validação e autorização.
- Sem banco, autenticação, checkout ou armazenamento de dados pessoais no MVP.

## Acessibilidade e qualidade
- HTML semântico, link para pular conteúdo, alt text, foco nativo, labels e aria-pressed/expanded.
- Contraste deve ser auditado com ferramenta automatizada.
- Testar 360px, 390px, 768px e desktop amplo.
- Confirmar carregamento das imagens externas e comportamento sem JavaScript.
- Considerar substituir imagens externas por fotografias próprias autorizadas antes de campanha pública.

## Referência visual pré-existente
Foi localizada na biblioteca do usuário a peça **“Storyboard Cinematográfico de Cestas Afetivas.png”** (criada em 14/10/2026), com fotografia de cesta de café da manhã, laço vinho, cartão manuscrito, iluminação quente e combinação vinho/creme/dourado. Ela sugere uma direção visual mais coerente com a marca do que o verde natalino genérico. O storyboard também apresenta ideias de mensagem personalizada e variedade de cestas; esses elementos são tratados como propostas criativas, não como confirmação de serviços ou produtos reais. A paleta da implementação foi ajustada para vinho, creme e dourado, mantendo a campanha sazonal sem copiar a composição gráfica do storyboard.
