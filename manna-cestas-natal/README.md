# Manna Cestas | Natal 2026

Vitrine digital estática, mobile-first, com catálogo demonstrativo e contato pelo Instagram. Projeto isolado em `manna-cestas-natal/` dentro do repositório `sites`.

## Estado atual

- Interface responsiva: implementada em HTML/CSS/JavaScript.
- Catálogo: três inspirações demonstrativas, não são ofertas reais.
- Preços e composições: não publicados porque ainda não foram confirmados.
- Instagram: link configurado para @mannas_cestas, informado pelo responsável.
- WhatsApp: integração preparada, mas número ainda não fornecido.
- Entrega, retirada, horários, pagamento e áreas atendidas: aguardam confirmação.
- Publicação em produção: não realizada.

## Como editar

1. Abra a pasta `manna-cestas-natal` no GitHub.
2. Edite `products.js` para adicionar, alterar ou remover produtos.
3. Edite `config.js` para atualizar Instagram, WhatsApp e informações da marca.
4. Edite `index.html` para textos e estrutura.
5. Edite `styles.css` para cores, tipografia e aparência.
6. Salve as alterações em um commit. O histórico do GitHub permite acompanhar e reverter versões.

### Adicionar um produto

Inclua um objeto em `window.MANNA_PRODUCTS` em `products.js`:

```js
{
  id: "cesta-nova",
  name: "Nome confirmado do produto",
  category: "natal", // natal | cafe | personalizada
  label: "Categoria",
  description: "Descrição confirmada pela proprietária.",
  image: "./assets/nome-da-foto.jpg",
  demo: false
}
```

Use fotografias próprias ou imagens licenciadas para uso comercial. Confirme autorização antes de publicar fotos de clientes ou pessoas.

### Ativar WhatsApp

Em `config.js`, informe o número comercial em formato internacional, somente números, incluindo 55 + DDD + telefone. Exemplo fictício de formato: `5512999999999`. Não use o exemplo como contato real.

Se o número ficar vazio, os links de consulta direcionam para o Instagram.

## Executar localmente

Abra `index.html` no navegador. Para uma experiência mais fiel, sirva a pasta com um servidor estático local, por exemplo:

```bash
python -m http.server 8000
```

Acesse `http://localhost:8000/manna-cestas-natal/` quando o servidor for iniciado na raiz do repositório.

## Estrutura

- `index.html`: estrutura e conteúdo.
- `styles.css`: design system e responsividade.
- `app.js`: filtros, menu mobile e renderização do catálogo.
- `config.js`: identidade e contatos editáveis.
- `products.js`: catálogo separado da interface.
- `docs/`: inteligência comercial, arquitetura e plano de validação.

## Privacidade e segurança

Não inserir tokens, senhas, dados bancários, endereços residenciais ou informações privadas. O repositório pai é público; tudo nesta pasta também será público.

## Fontes e limites

A pesquisa inicial de mercado e as lacunas conhecidas estão em `docs/inteligencia-comercial.md`. Informações de concorrentes são referências públicas e não comprovam dados da Manna Cestas.

## Validação

A implementação foi revisada estaticamente. Testes em navegador real, acessibilidade automatizada, performance e validação mobile ainda precisam ser executados antes da publicação.
## Adicionar fotos em “Pequenos grandes momentos”

1. Abra a pasta `manna-cestas-natal/assets/cestas/` no GitHub. Se ela ainda não existir, crie-a.
2. Envie as fotos das cestas em JPG, PNG ou WebP. Use nomes simples, por exemplo `cesta-01.jpg`, `cesta-02.jpg`.
3. Abra `products.js` e, no espaço correspondente, preencha `name`, `label` e `description`.
4. Em `image`, coloque o caminho relativo, por exemplo `./assets/cestas/cesta-01.jpg`.
5. Troque `placeholder: true` por `placeholder: false` ou remova essa propriedade. Salve a alteração.

Os seis espaços já aparecem no catálogo como áreas reservadas, sem fotos de banco de imagens e sem produtos inventados. Para adicionar mais cestas, copie um objeto do array `window.MANNA_PRODUCTS` e ajuste o número e os dados.
