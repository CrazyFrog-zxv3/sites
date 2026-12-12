# Mensagem em vídeo por QR Code — Mannas Cestas

## Arquitetura

- **WhatsApp:** a pessoa que compra envia o vídeo para o WhatsApp comercial da Mannas. A equipe salva o arquivo recebido e o cadastra na área administrativa.
- **Cloudflare Worker:** valida a chave da equipe, recebe o vídeo, cria um link aleatório de 256 bits e atende as rotas privadas.
- **R2 privado (`VIDEOS`):** guarda o arquivo sem domínio público e sem URL pública direta.
- **D1 (`DB`):** guarda nome, mensagem, tipo/tamanho do vídeo, prazo de expiração, chave do objeto e somente o hash SHA-256 do token. O token em texto puro é mostrado uma única vez no link/QR.
- **Área `/gestao/`:** upload do vídeo, texto opcional, prazo de retenção, confirmação de autorização, criação do link e QR Code local no navegador.
- **Página `/mensagem/<token>`:** cartão de abertura, vídeo e mensagem escrita. Não exige aplicativo nem cadastro do destinatário.

## Privacidade e limites

O link é privado por segredo (256 bits), não por autenticação de identidade. Qualquer pessoa que receber ou fotografar o QR/link poderá assistir. A página e a API enviam `noindex`, `no-store` e `no-referrer`; o bucket R2 não deve ser público. Não há analytics nem pixels de terceiros na página da mensagem.

O prazo é escolhido pela equipe a cada cadastro (7 a 365 dias). Mensagens vencidas deixam de abrir; a limpeza física do vídeo e do registro ocorre quando a equipe usa **Remover mensagens expiradas**. Revogação imediata é feita pela rota autenticada `DELETE /api/admin/messages/:id` (o ID é devolvido no cadastro).

Limite de upload: 50 MB por arquivo; formatos aceitos: MP4, WebM e MOV. O vídeo é enviado pelo navegador para o Worker e armazenado no R2 privado. O QR é gerado localmente pelo bundle `assets/js/qrcode.min.js`, sem enviar o link a um serviço externo.

## Bindings e secrets necessários

Configurar no ambiente Cloudflare, sem colocar valores no Git:

- D1 binding `DB`, com `worker/schema.sql` aplicado.
- R2 binding `VIDEOS`, ligado a um bucket privado exclusivo da Mannas.
- Static Assets binding `ASSETS`, apontando para a raiz `manna-cestas-natal/`.
- Secret `ADMIN_TOKEN`, uma chave aleatória forte, exclusiva da Mannas.
- Worker entrypoint: `worker/index.js`.
- Cron Trigger diário: `0 3 * * *` (UTC), para executar a remoção física automática de mensagens vencidas.

A integração de rotas e bindings deve manter a página principal existente. Rotas de API e `/mensagem/*` passam pelo Worker; arquivos estáticos restantes seguem para `ASSETS`. Não ativar domínio público do bucket R2.

## Teste local

`npm test`

## Antes de produção

1. Criar/selecionar uma conta Cloudflare autorizada e confirmar o orçamento/limites.
2. Criar bucket R2 privado e banco D1 isolados da DJPL e de qualquer outro projeto.
3. Configurar bindings/secrets fora do repositório.
4. Aplicar o schema, fazer deploy do Worker e integrar a hospedagem do site.
5. Testar upload real, reprodução em iOS/Android, HTTP Range, expiração, revogação, limpeza e recuperação de falhas.
6. Definir aviso de privacidade/consentimento e rotina operacional para receber, cadastrar, entregar e apagar vídeos.

Nenhum bucket, banco, chave, conta ou deploy é criado por este código. A implantação permanece pendente de configuração e autorização específicas.
