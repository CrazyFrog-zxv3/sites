# Backend PHP do catálogo Mannas Cestas

Backend independente para persistir no servidor os nomes editados no catálogo. O Worker Cloudflare dos cartões de vídeo por QR Code permanece separado.

## Requisitos
- PHP 8.1 ou superior;
- sessões PHP habilitadas;
- permissão de escrita no diretório privado;
- site e PHP na mesma origem.

## Instalação no servidor
1. Envie api.php, config.example.php e a pasta _private/ junto com catalogo-completo/.
2. Copie config.example.php para config.local.php. Não envie config.local.php ao GitHub.
3. Gere um hash no terminal da hospedagem:
   php -r "echo password_hash('SUA_SENHA_FORTE', PASSWORD_DEFAULT), PHP_EOL;"
4. Cole o hash no campo admin_password_hash de config.local.php. Nunca coloque a senha em JavaScript, HTML ou no repositório.
5. Para maior isolamento, configure data_dir com caminho absoluto fora de public_html. Se isso não for possível, _private inclui bloqueio Apache por .htaccess.
6. Acesse /manna-cestas-natal/catalogo-completo/ e entre com a senha configurada.

## API
- GET api.php?action=bootstrap: configuração, sessão e nomes para usuário autenticado.
- POST action=login: autentica com password_verify e cria sessão PHP.
- POST action=save: valida os IDs contra products.js e grava somente os nomes.
- POST action=logout: encerra a sessão.
- GET api.php?action=public: fornece apenas os nomes substituídos para a vitrine.
- Dados gravados atomicamente em arquivo JSON com permissões restritas.
- Cookies HttpOnly, Secure em HTTPS e SameSite=Strict; escrita exige token CSRF e mesma origem.

## Importante
O backend não fica ativo apenas por estar no GitHub. É necessário enviar os arquivos para uma hospedagem que execute PHP e criar config.local.php no servidor. O catálogo-base continua em products.js; o PHP guarda apenas os nomes alterados. Este backend atende à edição do catálogo e não substitui o Worker/D1 do recurso de vídeos por QR Code.
