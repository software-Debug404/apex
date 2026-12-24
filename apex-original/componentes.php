<?php
declare(strict_types=1);

function h(string $valor): string {
    return htmlspecialchars($valor, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function icone(string $nome): string {
    $paths = [
        'seta' => 'M3 12h18m-8-8 8 8-8 8',
        'diagonal' => 'M5 19 19 5M6 5h13v13',
        'fechar' => 'M5 5l14 14M5 19 19 5',
        'menu' => 'M2 7h20M2 16h20',
        'mais' => 'M12 3v18M3 12h18',
        'comparar' => 'M3 7h17l-4-4m5 14H4l4 4',
        'calendario' => 'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM3 10h18M8 3v4m8-4v4',
        'baixar' => 'M12 2v13m-5-5 5 5 5-5M4 16v5h16v-5',
    ];
    return '<svg class="icon icon-'.$nome.'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'.$paths[$nome].'"/></svg>';
}

function logo(): void { ?>
    <a class="logo" href="#inicio" aria-label="Apex, início">
        <img src="assets/img/apex.svg" width="46" height="31" alt="">
        <span>APEX</span>
    </a>
<?php }

function medidas(array $carro): array {
    return [
        'Potência' => [$carro['cv'], 'cv'],
        '0–100 km/h' => [$carro['tempo'], 's'],
        'Vel. máxima' => [$carro['max'], 'km/h'],
    ];
}

function ficha(array $carro): array {
    $dados = [];
    foreach (medidas($carro) as $nome => [$numero, $unidade]) {
        $dados[$nome] = $numero . ' ' . $unidade;
    }
    return $dados + [
        'Motor' => $carro['motor'], 'Torque' => $carro['torque'],
        'Câmbio' => $carro['cambio'], 'Tração' => $carro['tracao'],
        'Cor' => $carro['cor'], 'Ano' => $carro['ano'], 'Rodagem' => $carro['km'].' km',
    ];
}

function visita(string $id = '', string $classe = 'btn primary', string $rotulo = 'Agendar visita'): void { ?>
    <a class="<?= $classe ?>" href="?visita=<?= h($id) ?>#visita" data-open="visita" data-modelo="<?= h($id) ?>"><?= $rotulo ?> <?= icone('diagonal') ?></a>
<?php }
