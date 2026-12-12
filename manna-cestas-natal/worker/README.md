# QR Code de vídeo — Mannas Cestas

## Arquitetura adotada
- A equipe recebe o vídeo pelo WhatsApp e faz upload manual no canal oficial da Mannas Cestas, com visibilidade **Não listado**.
- O painel recebe nome, mensagem opcional e link do vídeo.
- O Worker valida pela YouTube Data API que o vídeo pertence ao canal configurado e está Não listado.
- D1 guarda hash do token, ID do vídeo, nome e datas. Não armazena mídia.
- A página individual usa o player incorporado em modo de privacidade aprimorada.
- O cartão deixa de abrir após 90 dias. O Cron solicita a exclusão do vídeo no YouTube e só remove o registro D1 após confirmação.

## OAuth obrigatório para validação e exclusão
Criar projeto no Google Cloud, ativar YouTube Data API v3 e criar OAuth 2.0 para aplicação web. Autorizar a conta Google que administra o canal da marca com escopo:
https://www.googleapis.com/auth/youtube.force-ssl

Configurar no Worker:
- YOUTUBE_CLIENT_ID
- YOUTUBE_CLIENT_SECRET (secret)
- YOUTUBE_REFRESH_TOKEN (secret)
- YOUTUBE_CHANNEL_ID
- ADMIN_TOKEN (secret)
- Binding D1 DB para mannas-cestas-video
- Cron diário 0 3 * * * UTC

O refresh token precisa ter acesso de gerenciamento ao canal oficial da marca. Sem OAuth válido, os cartões vencem e deixam de abrir, mas a exclusão física no YouTube fica pendente até a autorização ser corrigida. A limpeza tenta novamente.

## Segurança
O QR é um segredo de posse: qualquer pessoa com o link pode assistir até a expiração. Vídeos não listados não são confidenciais. O sistema valida canal e visibilidade; não aceita vídeos públicos, privados ou de outros canais. O token público não é salvo em texto puro. A página usa noindex, no-store, no-referrer e CSP. O player do YouTube pode processar dados quando carregado.

A página /gestao/ ainda deve ser restringida por Cloudflare Access quando existir domínio/rota próprio. O endpoint administrativo já exige ADMIN_TOKEN; noindex não é autenticação.

## Arquivos e teste
Schema: worker/schema.sql. Entry point: worker/index.js. Testes: npm test.
