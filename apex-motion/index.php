<?php
declare(strict_types=1);

require __DIR__ . '/componentes.php';
require __DIR__ . '/tracado.php';
$carros = require __DIR__ . '/catalogo.php';
$ids = array_keys($carros);
$total = count($ids);
$escolha = $_GET['modelo'] ?? $_GET['ficha'] ?? $_GET['visita'] ?? '';
$ativo = in_array($escolha, $ids, true) ? $escolha : $ids[0];
$pos = array_search($ativo, $ids, true);
$erro = isset($_GET['erro']);
$painel = match (true) {
    $erro, isset($_GET['visita']) => 'visita',
    isset($_GET['ficha']) => 'ficha',
    isset($_GET['comparar']) => 'comparar',
    default => '',
};
$links = ['inicio' => 'Início', 'estoque' => 'Estoque', 'desempenho' => 'Desempenho', 'sobre' => 'A Apex', 'duvidas' => 'Dúvidas'];
?>
<!doctype html>
<html lang="pt-BR">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="theme-color" content="#0d1011">
    <meta name="robots" content="noindex,nofollow">
    <title>Apex — Esportivos de alta performance</title>
    <meta name="description" content="Explore a seleção de esportivos da Apex. Compare os modelos Porsche, Ferrari e McLaren e planeje sua visita ao showroom.">
    <link rel="icon" href="assets/img/apex.svg" type="image/svg+xml">
    <link rel="preload" as="image" type="image/avif" href="assets/img/<?= $ativo ?>.avif" fetchpriority="high">
    <link rel="preload" as="font" type="font/woff2" href="assets/fonts/archivo.woff2" crossorigin>
    <link rel="stylesheet" href="assets/css/apex.css?v=<?= filemtime(__DIR__.'/assets/css/apex.css') ?>">
    <link rel="stylesheet" href="assets/css/movimento.css?v=<?= filemtime(__DIR__.'/assets/css/movimento.css') ?>">
    <link rel="stylesheet" href="assets/css/aceleracao.css?v=<?= filemtime(__DIR__.'/assets/css/aceleracao.css') ?>">
    <link rel="stylesheet" href="assets/css/tracado.css?v=<?= filemtime(__DIR__.'/assets/css/tracado.css') ?>">
    <script src="assets/js/apex.js?v=<?= filemtime(__DIR__.'/assets/js/apex.js') ?>" defer></script>
    <script src="assets/js/tracado.js?v=<?= filemtime(__DIR__.'/assets/js/tracado.js') ?>" defer></script>
    <script src="assets/js/aceleracao.js?v=<?= filemtime(__DIR__.'/assets/js/aceleracao.js') ?>" defer></script>
</head>
<body>
<div id="site" <?= $painel ? 'inert' : '' ?>>
<a class="skip" href="#estoque">Pular para o estoque</a>
<header class="top">
    <div class="width nav-row">
        <?php logo(); ?>
        <nav id="nav" aria-label="Navegação principal">
            <?php foreach ($links as $destino => $texto): ?>
                <a href="#<?= $destino ?>" <?= $destino === 'inicio' ? 'aria-current="location"' : '' ?>><?= $texto ?></a>
            <?php endforeach; ?>
        </nav>
        <?php visita('', 'btn outline top-visit'); ?>
        <button id="toggle" aria-expanded="false" aria-controls="nav" aria-label="Abrir menu"><?= icone('menu'), icone('fechar') ?></button>
    </div>
</header>
<main>
    <section id="inicio" class="showcase" aria-label="Esportivos em destaque" aria-roledescription="carrossel">
        <h1 class="sr">Apex — Esportivos em destaque</h1>
        <div class="landscape">
            <?php foreach ($carros as $id => $carro): ?>
            <div class="scene <?= $id === $ativo ? 'current' : '' ?>" data-scene="<?= $id ?>" aria-hidden="<?= $id !== $ativo ? 'true' : 'false' ?>">
                <div class="lens">
                    <picture>
                        <source type="image/avif" srcset="assets/img/<?= $id ?>.avif">
                        <img width="1672" height="941" draggable="false" src="assets/img/<?= $id ?>.webp"
                             fetchpriority="<?= $id === $ativo ? 'high' : 'low' ?>" alt="<?= h($carro['alt']) ?>">
                    </picture>
                    <?php tracado($id); ?>
                    <div class="plotter" hidden>
                        <input type="range" min="0" max="100" value="43" aria-label="Revelar a foto do <?= h($carro['marca'].' '.$carro['modelo']) ?> sobre o desenho">
                        <span class="grip" aria-hidden="true">
                            <svg viewBox="0 0 28 16" width="28" height="16" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2">
                                <path d="M10 3 5 8l5 5m8-10 5 5-5 5"/>
                            </svg>
                        </span>
                    </div>
                    <span class="beam near" aria-hidden="true"></span>
                    <span class="beam far" aria-hidden="true"></span>
                </div>
            </div>
            <?php endforeach; ?>
        </div>
        <div class="width stage">
            <?php foreach ($carros as $id => $carro): ?>
            <div class="slide" data-slide="<?= $id ?>" role="group" aria-label="<?= $carro['marca'].' '.$carro['modelo'] ?>" <?= $id === $ativo ? '' : 'hidden' ?>>
                <div class="intro">
                    <p class="label"><?= $carro['marca'] ?></p>
                    <h2><?php foreach (explode(' ', $carro['modelo']) as $n => $parte): ?><?= $n ? ' ' : '' ?><span style="--part:<?= $n ?>"><?= h($parte) ?></span><?php endforeach; ?></h2>
                    <div class="intro-actions">
                        <a class="btn primary" data-open="ficha" data-modelo="<?= $id ?>" href="?ficha=<?= $id ?>#ficha" aria-label="Ver detalhes do <?= $carro['marca'].' '.$carro['modelo'] ?>">Ver detalhes <?= icone('seta') ?></a>
                        <button class="design-toggle" type="button" aria-expanded="false">
                            <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true">
                                <path d="m12 2 10 5.5v9L12 22 2 16.5v-9Z M2 7.5 12 13l10-5.5 M12 13v9"/>
                                <path d="M2 16.5 12 11l10 5.5M12 11V2" stroke-dasharray="2 2" opacity=".6"/>
                            </svg>
                            <span>Ver desenho</span>
                        </button>
                    </div>
                </div>
                <dl class="specs">
                    <?php foreach (medidas($carro) as $nome => [$num, $unidade]): ?>
                    <div><dt><?= $nome ?></dt><dd><b class="reading"><?= h($num) ?></b> <span><?= $unidade ?></span></dd></div>
                    <?php endforeach; ?>
                </dl>
            </div>
            <?php endforeach; ?>
            <div class="pager">
                <a class="circle" data-step="-1" href="?modelo=<?= $ids[($pos + $total - 1) % $total] ?>#inicio" aria-label="Modelo anterior"><?= icone('seta') ?></a>
                <a class="circle" data-step="1" href="?modelo=<?= $ids[($pos + 1) % $total] ?>#inicio" aria-label="Próximo modelo"><?= icone('seta') ?></a>
                <div class="counter" aria-hidden="true">
                    <b><?= sprintf('%02d', $pos + 1) ?></b>
                    <span class="track" style="--n:<?= $total ?>;--i:<?= $pos ?>"></span>
                    <span><?= sprintf('%02d', $total) ?></span>
                </div>
                <button class="playback" type="button" hidden aria-label="Pausar apresentação">
                    <svg viewBox="0 0 44 44" width="44" height="44" aria-hidden="true" fill="none">
                        <circle cx="22" cy="22" r="18" stroke="currentColor" opacity=".35"/>
                        <circle class="countdown" cx="22" cy="22" r="18" transform="rotate(-90 22 22)" pathLength="100" stroke="var(--accent)" stroke-width="2" stroke-dasharray="100" stroke-dashoffset="100"/>
                        <path class="pause" d="M19 16.5v11m6-11v11" stroke="currentColor" stroke-width="2.8"/>
                        <path class="play" d="M18 15.5 28.5 22 18 28.5Z" fill="currentColor"/>
                    </svg>
                </button>
            </div>
            <p class="sr" role="status" aria-live="polite" aria-atomic="true"></p>
        </div>
    </section>
    <section id="estoque" class="block width">
        <div class="section-head">
            <div>
                <p class="label">Estoque</p>
                <h2 class="heading">Nossa seleção</h2>
            </div>
            <a href="?comparar#comparar" class="btn outline compare" data-open="comparar"><?= icone('comparar') ?>Comparar modelos</a>
        </div>
        <div class="stock">
            <?php foreach ($carros as $id => $carro): ?>
            <article>
                <a class="car" href="?ficha=<?= $id ?>#ficha" data-open="ficha" data-modelo="<?= $id ?>">
                    <div class="frame">
                        <picture>
                            <source type="image/avif" srcset="assets/img/<?= $id ?>.avif">
                            <img src="assets/img/<?= $id ?>.webp" width="1672" height="941" alt="" loading="lazy">
                        </picture>
                    </div>
                    <div class="car-row">
                        <div>
                            <h3><?= $carro['marca'].' '.$carro['modelo'] ?></h3>
                            <p><?= $carro['ano'] ?> <i></i> <?= $carro['km'] ?> km <i></i> <?= $carro['cv'] ?> cv</p>
                        </div>
                        <span class="circle"><?= icone('diagonal') ?></span>
                    </div>
                    <strong>R$ <?= $carro['preco'] ?></strong>
                </a>
            </article>
            <?php endforeach; ?>
        </div>
    </section>
    <?php require __DIR__ . '/desempenho.php'; ?>
    <section id="sobre" class="about">
        <div class="photo">
            <picture>
                <source type="image/avif" srcset="assets/img/cockpit.avif">
                <img src="assets/img/cockpit.webp" width="1536" height="1024" loading="lazy" alt="Detalhe do volante de um Porsche com revestimento escuro e costura laranja.">
            </picture>
        </div>
        <div class="about-copy">
            <p class="label">A Apex</p>
            <h2 class="heading">A escolha começa ao volante.</h2>
            <p>Um seis-cilindros que pede giros altos ou a resposta imediata de um híbrido? Na Apex, a escolha começa pelo que você quer sentir ao volante.</p>
            <p>Na nossa loja em São Paulo, você pode ver os modelos lado a lado, conhecer o histórico de cada exemplar e ajustar a posição de dirigir antes de decidir.</p>
            <?php visita(); ?>
        </div>
    </section>
    <section id="duvidas" class="block width faq">
        <div>
            <p class="label">Atendimento</p>
            <h2 class="heading">Dúvidas <br>frequentes</h2>
        </div>
        <div class="answers">
            <?php foreach ([
                'Como funciona a visita à Apex?' => 'Escolha o modelo, a data e o horário. Nesta demonstração, você pode baixar um lembrete para a sua agenda. A loja é fictícia e nenhuma reserva é enviada.',
                'Posso comparar os carros?' => 'Sim. Em “Comparar modelos”, veja o preço, a motorização e o desempenho dos três esportivos lado a lado. Selecione o nome de um deles para abrir a ficha completa.',
                'Os preços e as fotos são reais?' => 'Este é um catálogo de demonstração. Preços, anos e quilometragens são fictícios. As imagens foram geradas com IA e as fichas técnicas usam dados dos fabricantes.',
                'O que significam os números de desempenho?' => 'A potência é medida em cavalos-vapor (cv). A aceleração mostra quantos segundos o carro leva para sair do repouso e chegar a 100 km/h. A velocidade máxima é a informada pela marca.',
            ] as $pergunta => $resposta): ?>
            <details><summary><?= $pergunta ?> <?= icone('mais') ?></summary><p><?= $resposta ?></p></details>
            <?php endforeach; ?>
        </div>
    </section>
</main>
<footer>
    <div class="width foot">
        <?php logo(); ?>
        <div class="credits">
            <p class="security-note">
              Feito com
              <span class="footer-heart" data-fa="heart">
                <svg class="fa-svg" viewBox="0 0 512 512" aria-hidden="true" focusable="false">
                  <path fill="currentColor" d="M47.6 300.4L228.3 469.1c7.5 7 17.4 10.9 27.7 10.9s20.2-3.9 27.7-10.9l180.7-168.7c30.4-28.3 47.6-68 47.6-109.5v-5.8C512 115.3 461.6 56 392.2 48.6c-45.6-4.9-89.7 10.7-121.9 42.9L256 105.8l-14.3-14.3c-32.2-32.2-76.3-47.8-121.9-42.9C50.4 56 0 115.3 0 185.1v5.8c0 41.5 17.2 81.2 47.6 109.5z"></path>
                </svg>
              </span>
              <a href="https://cowboydev.com.br/" target="_blank" rel="author external noopener noreferrer" aria-label="Visitar o site da CowBoyDev (abre em nova aba)">CowBoyDev</a>
            </p>
            <small>Projeto de demonstração · Estoque fictício</small>
        </div>
        <a class="back" href="#inicio">Voltar ao topo <?= icone('seta') ?></a>
    </div>
</footer>
</div>
<?php require __DIR__ . '/paineis.php'; ?>
</body>
</html>
