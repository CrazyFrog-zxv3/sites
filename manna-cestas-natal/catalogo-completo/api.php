<?php
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('Pragma: no-cache');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: same-origin');
header('X-Frame-Options: DENY');

$isHttps = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
    || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
session_name('mannas_catalog_session');
session_set_cookie_params([
    'lifetime' => 0,
    'path' => rtrim(str_replace('\\', '/', dirname((string)($_SERVER['SCRIPT_NAME'] ?? '/'))), '/') . '/',
    'secure' => $isHttps,
    'httponly' => true,
    'samesite' => 'Strict',
]);
session_start();

function respond(int $status, array $body): never {
    http_response_code($status);
    echo json_encode($body, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}
function config(): array {
    $path = __DIR__ . '/config.local.php';
    if (!is_file($path)) return [];
    $value = require $path;
    return is_array($value) ? $value : [];
}
function dataDirectory(array $cfg): string {
    $configured = trim((string)($cfg['data_dir'] ?? ''));
    $path = $configured !== '' ? $configured : (__DIR__ . '/_private');
    if (!is_dir($path) && !mkdir($path, 0700, true) && !is_dir($path)) {
        respond(500, ['ok' => false, 'error' => 'Não foi possível preparar o armazenamento privado.']);
    }
    @chmod($path, 0700);
    return rtrim($path, DIRECTORY_SEPARATOR);
}
function csrfValid(): bool {
    $token = (string)($_SERVER['HTTP_X_CSRF_TOKEN'] ?? '');
    return $token !== '' && isset($_SESSION['csrf']) && hash_equals((string)$_SESSION['csrf'], $token);
}
function sameOrigin(): bool {
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    if ($origin === '') return true;
    $originHost = parse_url($origin, PHP_URL_HOST);
    $requestHost = preg_replace('/:\d+$/', '', (string)($_SERVER['HTTP_HOST'] ?? ''));
    return is_string($originHost) && strtolower($originHost) === strtolower($requestHost);
}
function readProducts(): array {
    $path = dirname(__DIR__) . '/products.js';
    if (!is_file($path)) respond(500, ['ok' => false, 'error' => 'Arquivo products.js não encontrado.']);
    $source = file_get_contents($path);
    if (!is_string($source) || !preg_match('/window\.MANNA_PRODUCTS\s*=\s*(\[.*\]);?\s*$/s', trim($source), $match)) {
        respond(500, ['ok' => false, 'error' => 'Não foi possível interpretar products.js.']);
    }
    $products = json_decode($match[1], true);
    if (!is_array($products)) respond(500, ['ok' => false, 'error' => 'O catálogo base contém JSON inválido.']);
    return $products;
}
function readNames(string $directory): array {
    $path = $directory . '/catalog-names.json';
    if (!is_file($path)) return [];
    $decoded = json_decode((string)file_get_contents($path), true);
    return is_array($decoded) ? $decoded : [];
}
function writeNames(string $directory, array $names): void {
    $path = $directory . '/catalog-names.json';
    $temporary = $path . '.' . bin2hex(random_bytes(6)) . '.tmp';
    $json = json_encode($names, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT | JSON_THROW_ON_ERROR);
    if (file_put_contents($temporary, $json, LOCK_EX) === false) {
        respond(500, ['ok' => false, 'error' => 'Não foi possível gravar o catálogo.']);
    }
    @chmod($temporary, 0600);
    if (!rename($temporary, $path)) {
        @unlink($temporary);
        respond(500, ['ok' => false, 'error' => 'Não foi possível concluir a gravação do catálogo.']);
    }
    @chmod($path, 0600);
}
function body(): array {
    $raw = file_get_contents('php://input');
    if (!is_string($raw) || strlen($raw) > 65536) respond(413, ['ok' => false, 'error' => 'Requisição muito grande.']);
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : [];
}

$cfg = config();
$passwordHash = (string)($cfg['admin_password_hash'] ?? '');
$configured = $passwordHash !== '' && !str_contains($passwordHash, 'COLOQUE_O_HASH_AQUI');
$directory = dataDirectory($cfg);
$method = strtoupper((string)($_SERVER['REQUEST_METHOD'] ?? 'GET'));
$action = (string)($_GET['action'] ?? '');

if ($method === 'GET' && $action === 'public') {
    respond(200, ['ok' => true, 'names' => readNames($directory)]);
}
if ($method === 'GET' && $action === 'bootstrap') {
    if (empty($_SESSION['csrf'])) $_SESSION['csrf'] = bin2hex(random_bytes(32));
    respond(200, [
        'ok' => true,
        'configured' => $configured,
        'authenticated' => !empty($_SESSION['admin']),
        'csrf' => $_SESSION['csrf'],
        'names' => !empty($_SESSION['admin']) ? readNames($directory) : [],
        'product_count' => count(readProducts()),
    ]);
}
if ($method !== 'POST') respond(405, ['ok' => false, 'error' => 'Método não permitido.']);
if (!sameOrigin()) respond(403, ['ok' => false, 'error' => 'Origem não permitida.']);
$input = body();
$action = (string)($input['action'] ?? '');
if (!csrfValid()) respond(403, ['ok' => false, 'error' => 'Sessão expirada. Atualize a página e tente novamente.']);

if ($action === 'login') {
    if (!$configured) respond(503, ['ok' => false, 'error' => 'Configure config.local.php no servidor antes do primeiro acesso.']);
    $now = time();
    if ((int)($_SESSION['locked_until'] ?? 0) > $now) respond(429, ['ok' => false, 'error' => 'Muitas tentativas. Aguarde alguns minutos.']);
    $password = (string)($input['password'] ?? '');
    if ($password === '' || !password_verify($password, $passwordHash)) {
        $attempts = (int)($_SESSION['login_attempts'] ?? 0) + 1;
        $_SESSION['login_attempts'] = $attempts;
        if ($attempts >= 6) {
            $_SESSION['locked_until'] = $now + 600;
            $_SESSION['login_attempts'] = 0;
        }
        respond(401, ['ok' => false, 'error' => 'Senha incorreta.']);
    }
    session_regenerate_id(true);
    $_SESSION['admin'] = true;
    $_SESSION['login_attempts'] = 0;
    $_SESSION['locked_until'] = 0;
    $_SESSION['csrf'] = bin2hex(random_bytes(32));
    respond(200, ['ok' => true, 'csrf' => $_SESSION['csrf']]);
}
if ($action === 'logout') {
    $_SESSION = [];
    if (ini_get('session.use_cookies')) {
        $params = session_get_cookie_params();
        setcookie(session_name(), '', [
            'expires' => time() - 42000, 'path' => $params['path'],
            'secure' => $params['secure'], 'httponly' => $params['httponly'],
            'samesite' => 'Strict',
        ]);
    }
    session_destroy();
    respond(200, ['ok' => true]);
}
if (empty($_SESSION['admin'])) respond(401, ['ok' => false, 'error' => 'Acesso não autorizado.']);
if ($action === 'save') {
    $provided = $input['names'] ?? null;
    if (!is_array($provided)) respond(400, ['ok' => false, 'error' => 'Formato de catálogo inválido.']);
    $validIds = [];
    foreach (readProducts() as $product) {
        if (isset($product['id'])) $validIds[(string)$product['id']] = true;
    }
    $clean = [];
    foreach ($provided as $id => $name) {
        $id = (string)$id;
        if (!isset($validIds[$id])) continue;
        if (!is_string($name)) respond(400, ['ok' => false, 'error' => 'Nome de produto inválido.']);
        $name = trim(preg_replace('/\s+/u', ' ', $name) ?? '');
        if ($name === '' || mb_strlen($name, 'UTF-8') > 90) {
            respond(400, ['ok' => false, 'error' => 'Cada nome deve ter entre 1 e 90 caracteres.']);
        }
        $clean[$id] = $name;
    }
    writeNames($directory, $clean);
    respond(200, ['ok' => true, 'names' => $clean, 'saved_at' => gmdate('c')]);
}
respond(400, ['ok' => false, 'error' => 'Ação desconhecida.']);
