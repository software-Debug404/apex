<?php
declare(strict_types=1);

$carros = require __DIR__ . '/catalogo.php';
$modelo = $_GET['modelo'] ?? '';
$data = $_GET['data'] ?? '';
$hora = $_GET['hora'] ?? '';
$horarios = ['10:00', '11:00', '14:00', '15:00', '16:00', '17:00'];

function voltarParaVisita(): never
{
    header('Location: ./?erro=data#visita', true, 303);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'GET'
    || !in_array($modelo, ['porsche', 'ferrari', 'mclaren'], true)
    || !isset($carros[$modelo])
    || !is_string($data)
    || !preg_match('/\A[0-9]{4}-[0-9]{2}-[0-9]{2}\z/', $data)
    || !in_array($hora, $horarios, true)
) {
    voltarParaVisita();
}

$fuso = new DateTimeZone('America/Sao_Paulo');
$hoje = new DateTimeImmutable('today', $fuso);
$dia = DateTimeImmutable::createFromFormat('!Y-m-d', $data, $fuso);
if (!$dia || $dia->format('Y-m-d') !== $data
    || $dia <= $hoje || $dia > $hoje->modify('+90 days')
    || $dia->format('N') === '7'
) {
    voltarParaVisita();
}

// O calendário recebe instantes UTC, mesmo quando o aparelho usa outro fuso.
$inicio = $dia->setTime((int) substr($hora, 0, 2), 0)->setTimezone(new DateTimeZone('UTC'));
$fim = $inicio->modify('+1 hour');
$formato = 'Ymd\THis\Z';
$carro = $carros[$modelo]['marca'] . ' ' . $carros[$modelo]['modelo'];
$titulo = strtr($carro, ["\\" => "\\\\", "," => "\\,", ";" => "\\;", "\r" => "", "\n" => "\\n"]);

$linhas = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Apex//Visita de demonstracao//PT-BR',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    'UID:visita-' . $modelo . '-' . $inicio->format($formato) . '@apex.invalid',
    'DTSTAMP:' . gmdate($formato),
    'DTSTART:' . $inicio->format($formato),
    'DTEND:' . $fim->format($formato),
    'SUMMARY:Apex | Visita de demonstração — ' . $titulo,
    'DESCRIPTION:Lembrete de demonstração. Nenhuma reserva foi feita.',
    'STATUS:TENTATIVE',
    'END:VEVENT',
    'END:VCALENDAR',
];

header('Content-Type: text/calendar; charset=utf-8');
header('Content-Disposition: attachment; filename="apex-' . $modelo . '-' . $data . '.ics"');
header('Cache-Control: no-store');
echo implode("\r\n", $linhas) . "\r\n";
