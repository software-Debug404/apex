<?php
// O arco de 252 graus usa a mesma escala para os três carros.
$inicial = $carros[$ativo];
?>
<section id="desempenho" class="run" aria-labelledby="run-title">
    <div class="width run-layout">
        <div class="run-info">
            <p class="label">Desempenho</p>
            <h2 class="heading" id="run-title">0 a 100 km/h</h2>
            <p class="run-tip">Simulação com os tempos de fábrica.</p>
            <div class="run-cars" role="group" aria-label="Aceleração por modelo">
                <?php foreach ($carros as $id => $carro): ?>
                    <button type="button" disabled data-run="<?= $id ?>" data-duration="<?= (int)round((float) str_replace(',', '.', $carro['tempo']) * 1000) ?>"
                            aria-pressed="<?= $id === $ativo ? 'true' : 'false' ?>">
                        <svg viewBox="0 0 28 28" width="28" height="28" aria-hidden="true">
                            <circle cx="14" cy="14" r="13.2" fill="none" stroke="currentColor"/>
                            <path d="M11 9 19 14 11 19Z" fill="currentColor"/>
                        </svg>
                        <span><?= $carro['marca'].' '.$carro['modelo'] ?></span>
                        <strong><?= $carro['tempo'] ?> s</strong>
                    </button>
                <?php endforeach; ?>
            </div>
        </div>
        <div class="cluster" aria-hidden="true">
            <svg viewBox="0 0 480 420" fill="none" class="gauge" xmlns="http://www.w3.org/2000/svg">
                <defs>
                    <linearGradient id="rev" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop stop-color="#ff9b47" />
                        <stop offset=".56" stop-color="#ff6821" />
                        <stop offset="1" stop-color="#ff4213" />
                    </linearGradient>
                    <path id="arc" d="M86.29 341.68 A190 190 0 1 1 393.71 341.68" pathLength="100"/>
                </defs>
                <g stroke-width="1">
                    <use href="#arc" stroke="#ffffff30" transform="translate(-32.84 -31.47) scale(1.13684)" />
                    <use href="#arc" stroke="#ffffff2b" transform="translate(24 23) scale(.9)" />
                    <use href="#arc" stroke="#363b3d" stroke-width="7"/>
                    <use href="#arc" class="meter-fill" stroke="url(#rev)" stroke-width="7" stroke-dasharray="100"/>
                    <?php for ($n = 0; $n <= 100; $n++):
                        $angle = -126 + $n * 2.52;
                        $major = $n % 10 === 0;
                        $y = $major ? 15 : ($n % 5 === 0 ? 20 : 25);
                    ?>
                    <path d="M240 30V<?= $y ?>" transform="rotate(<?= $angle ?> 240 230)"
                          stroke="<?= $major ? '#fafafa' : '#a2a8ac' ?>" stroke-width="<?= $major ? 2 : 1 ?>"/>
                    <?php if ($major): ?>
                    <text x="<?= round(240 + 147 * sin(deg2rad($angle)), 2) ?>" y="<?= round(230 - 147 * cos(deg2rad($angle)), 2) ?>"
                          dominant-baseline="central" text-anchor="middle" class="tick-label"><?= $n ?></text>
                    <?php endif; endfor; ?>
                </g>
                <g class="needle" transform="rotate(126 240 230)">
                    <path fill="#ff601f" d="M238.6 16h2.8l5.1 39-6.5 12-6.5-12Z"/>
                    <path fill="#fff" d="M239 16h2l1 25h-4Z"/>
                </g>
            </svg>
            <div class="dial-value">
                <b class="speed">100</b>
                <span>km/h</span>
            </div>
            <div class="elapsed">
                <span class="elapsed-time"><?= $inicial['tempo'] ?>0</span> s
            </div>
        </div>
    </div>
</section>
