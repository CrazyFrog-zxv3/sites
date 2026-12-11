# Mannas Cestas | Natal 2026

Vitrine digital estática, responsiva e mobile-first da Mannas Cestas. O projeto fica isolado em `manna-cestas-natal/` dentro do repositório `sites`.

## Estado implementado

- Página institucional com campanha de Natal, apresentação da marca, instruções de pedido e contato.
- Seção **Pequenos grandes momentos** com seis espaços editáveis para fotos reais.
- Catálogo sem filtros, preços, estoque ou composições inventadas.
- Dados dos seis cards separados em `products.js`.
- Identidade, Instagram e configurações complementares em `config.js`.
- Menu mobile com estado acessível e fechamento após navegação.
- Layout responsivo para celular, tablet e desktop.
- Nenhum checkout, login, banco de dados ou coleta de dados pessoais.
- Site ainda não publicado em produção.

## Como adicionar as fotos reais

1. Abra `manna-cestas-natal/assets/cestas/` no GitHub.
2. Envie a foto em JPG, PNG ou WebP. Sugestão de nomes: `cesta-01.jpg`, `cesta-02.jpg` etc.
3. Abra `products.js` e localize o objeto com o mesmo número.
4. Preencha `name`, `label` e `description` com informações confirmadas pela proprietária.
5. Em `image`, informe o caminho relativo, por exemplo: `./assets/cestas/cesta-01.jpg`.
6. Salve em um commit. A foto passa a aparecer no card correspondente.

Para adicionar mais cards, copie um objeto do array `window.MANNA_PRODUCTS`, atribua um novo `id` e atualize o nome do arquivo e o número da foto.

## Contatos e dados comerciais

- Instagram: `@mannas_cestas`.
- O contato exibido no botão flutuante do site foi mantido conforme a edição existente do responsável.
- Não publique preços, composição, disponibilidade, entrega, retirada, pagamento ou horários sem confirmação da proprietária.
- O link de consulta de cada cesta usa a configuração de contato definida no código. Revise os canais antes de qualquer campanha pública.

## Como editar

- `index.html`: estrutura, textos e links institucionais.
- `styles.css`: cores, tipografia, layout e responsividade.
- `app.js`: menu e renderização dos cards.
- `config.js`: identidade e configurações gerais.
- `products.js`: nomes, descrições, rótulos e caminhos das fotos.
- `assets/cestas/`: fotografias próprias autorizadas.
- `docs/`: decisões de arquitetura, inteligência comercial e validação.

O repositório pai é público. Todo arquivo colocado nesta pasta também ficará público. Não inclua tokens, senhas, dados bancários, endereços residenciais ou informações privadas.

## Executar localmente

Na raiz do repositório:

```bash
python -m http.server 8000
```

Acesse `http://localhost:8000/manna-cestas-natal/`.

## Critério para publicação

Antes de divulgar o site como canal comercial, confirme os dados e imagens com a proprietária, teste os contatos e a experiência em celular e desktop, revise acessibilidade e desempenho e obtenha autorização explícita para publicar.
