<?php
declare(strict_types=1);

function load_env_file(string $path): array
{
    if (!is_file($path)) {
        return [];
    }
    $values = [];
    foreach (file($path, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) ?: [] as $line) {
        $line = trim($line);
        if ($line === '' || str_starts_with($line, '#') || !str_contains($line, '=')) {
            continue;
        }
        [$name, $value] = array_map('trim', explode('=', $line, 2));
        $length = strlen($value);
        if ($length >= 2 && (($value[0] === '"' && $value[$length - 1] === '"') || ($value[0] === "'" && $value[$length - 1] === "'"))) {
            $value = trim(substr($value, 1, -1));
        }
        $values[$name] = $value;
    }
    return $values;
}

$repoRoot = dirname(__DIR__);
$env = array_merge(
    load_env_file($repoRoot . '/../nisia_TechSisters-secrets/php.env'),
    load_env_file($repoRoot . '/api/.env'),
);

$get = static function (string $name, string $default = '') use ($env): string {
    $value = getenv($name);
    if ($value !== false && $value !== '') {
        return trim((string)$value);
    }
    return trim((string)($env[$name] ?? $default));
};

$origins = array_values(array_filter(array_map(
    static fn(string $origin) => trim(trim($origin), "\"'"),
    explode(',', $get('CORS_ORIGINS', 'http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173,http://127.0.0.1:4173'))
)));

$normalizeModel = static function (string $model, string $default): string {
    $model = trim(trim($model), "\"'");
    if (str_starts_with($model, 'models/')) {
        $model = substr($model, 7);
    }
    return $model !== '' ? $model : $default;
};

return [
    'gemini_api_key' => $get('GEMINI_API_KEY'),
    'gemini_model' => $normalizeModel($get('GEMINI_MODEL', 'gemini-3.5-flash-lite'), 'gemini-3.5-flash-lite'),
    'gemini_fallback_model' => $normalizeModel($get('GEMINI_FALLBACK_MODEL', 'gemini-2.5-flash'), ''),
    'supabase_url' => $get('SUPABASE_URL', $get('VITE_SUPABASE_URL')),
    'supabase_anon_key' => $get('SUPABASE_ANON_KEY', $get('VITE_SUPABASE_ANON_KEY')),
    'cors_origins' => $origins ?: ['*'],
];
