<?php
/**
 * Copie este arquivo para config.local.php no servidor.
 * Gere o hash com:
 * php -r "echo password_hash('SUA_SENHA_FORTE', PASSWORD_DEFAULT), PHP_EOL;"
 */
return [
    'admin_password_hash' => 'COLOQUE_O_HASH_AQUI',
    // Opcional: prefira um caminho absoluto fora da pasta pública da hospedagem.
    // 'data_dir' => '/home/SEU_USUARIO/mannas-private',
];
