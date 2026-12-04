<?php
header('Content-Type: application/json; charset=utf-8');

function sendJson($status, $data) {
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendJson(405, ['error' => 'Este endpoint acepta solo POST.']);
}

$input = json_decode(file_get_contents('php://input'), true);
if (!is_array($input)) {
    sendJson(400, ['error' => 'El cuerpo debe ser JSON válido.']);
}

$question = trim($input['question'] ?? '');
if ($question === '') {
    sendJson(400, ['error' => 'Escribe una pregunta.']);
}
if (strlen($question) > 2000) {
    sendJson(400, ['error' => 'La pregunta supera el máximo permitido.']);
}

$payload = json_encode([
    'model' => 'gemma3:1b',
    'messages' => [
        ['role' => 'user', 'content' => $question]
    ],
    'stream' => false
], JSON_UNESCAPED_UNICODE);

$curl = curl_init('http://127.0.0.1:11434/api/chat');
curl_setopt_array($curl, [
    CURLOPT_POST => true,
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_HTTPHEADER => ['Content-Type: application/json'],
    CURLOPT_POSTFIELDS => $payload,
    CURLOPT_CONNECTTIMEOUT => 5,
    CURLOPT_TIMEOUT => 120
]);

$result = curl_exec($curl);
if ($result === false) {
    $detail = curl_error($curl);
    curl_close($curl);
    sendJson(502, ['error' => 'No se pudo conectar con Ollama.', 'detail' => $detail]);
}

$status = curl_getinfo($curl, CURLINFO_HTTP_CODE);
curl_close($curl);
if ($status < 200 || $status >= 300) {
    sendJson(502, ['error' => 'Ollama devolvió un error.', 'detail' => $result]);
}

$response = json_decode($result, true);
$answer = $response['message']['content'] ?? null;
if (!is_string($answer) || $answer === '') {
    sendJson(502, ['error' => 'La respuesta de Ollama no tenía el formato esperado.']);
}

sendJson(200, ['reply' => $answer]);