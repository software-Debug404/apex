<?php
// Sem JS, as URLs de cada ação abrem o diálogo diretamente a partir do PHP.
$hoje = new DateTimeImmutable('today', new DateTimeZone('America/Sao_Paulo'));
$minimo = $hoje->modify('tomorrow')->format('Y-m-d');
$maximo = $hoje->modify('+90 days')->format('Y-m-d');
$horarios = ['10:00', '11:00', '14:00', '15:00', '16:00', '17:00'];
$comparacao = array_map('ficha', $carros);
function fechar(string $destino): void { ?>
    <a class="close circle" href="<?= h($destino) ?>" aria-label="Fechar" data-close autofocus><?= icone('fechar') ?></a>
<?php } ?>
<dialog id="ficha" aria-labelledby="nome-<?= $ativo ?>" <?= $painel === 'ficha' ? 'open' : '' ?>>
    <?php fechar('?modelo='.$ativo.'#inicio'); ?>
    <?php foreach ($carros as $id => $carro): ?>
        <article class="detail" data-detail="<?= $id ?>" <?= $id === $ativo ? '' : 'hidden' ?>>
            <div class="detail-scroll">
                <div class="detail-head">
                    <picture>
                        <source type="image/avif" srcset="assets/img/<?= $id ?>.avif">
                        <img loading="lazy" width="1672" height="941" src="assets/img/<?= $id ?>.webp" alt="<?= h($carro['alt']) ?>">
                    </picture>
                    <div>
                        <p class="label"><?= $carro['marca'] ?></p>
                        <h2 id="nome-<?= $id ?>"><?= $carro['modelo'] ?></h2>
                    </div>
                </div>
                <div class="detail-body">
                    <p><?= $carro['texto'] ?></p>
                    <dl class="facts">
                        <?php foreach (ficha($carro) as $campo => $valor): ?>
                        <div><dt><?= $campo ?></dt><dd><?= h($valor) ?></dd></div>
                        <?php endforeach; ?>
                    </dl>
                    <a class="source" href="<?= h($carro['fonte']) ?>" rel="noopener noreferrer" target="_blank">Ficha do fabricante <?= icone('diagonal') ?></a>
                </div>
            </div>
            <div class="detail-foot">
                <div><small>Valor do veículo</small><strong>R$ <?= $carro['preco'] ?></strong></div>
                <?php visita($id); ?>
            </div>
        </article>
    <?php endforeach; ?>
</dialog>
<dialog id="comparar" aria-labelledby="compare-title" <?= $painel === 'comparar' ? 'open' : '' ?>>
    <?php fechar('./#estoque'); ?>
    <h2 id="compare-title" class="dialog-title">Comparar modelos</h2>
    <table>
        <thead>
            <tr>
                <td></td>
                <?php foreach ($carros as $id => $carro): ?>
                <th scope="col">
                    <a href="?ficha=<?= $id ?>#ficha" data-open="ficha" data-modelo="<?= $id ?>">
                        <span><?= $carro['marca'] ?></span>
                        <?= $carro['modelo'] ?> <?= icone('diagonal') ?>
                    </a>
                </th>
                <?php endforeach; ?>
            </tr>
        </thead>
        <tbody>
            <?php foreach (array_keys($comparacao[$ids[0]]) as $campo): ?>
            <tr>
                <th scope="row"><?= $campo ?></th>
                <?php foreach ($comparacao as $fatos): ?>
                <td><?= h($fatos[$campo]) ?></td>
                <?php endforeach; ?>
            </tr>
            <?php endforeach; ?>
            <tr>
                <th scope="row">Preço em R$</th>
                <?php foreach ($carros as $carro): ?>
                <td><?= $carro['preco'] ?></td>
                <?php endforeach; ?>
            </tr>
        </tbody>
    </table>
</dialog>
<dialog id="visita" aria-labelledby="visit-title" <?= $painel === 'visita' ? 'open' : '' ?>>
    <?php fechar('?modelo='.$ativo.'#inicio'); ?>
    <p class="label">Showroom Apex</p>
    <h2 id="visit-title" class="dialog-title">Agendar visita</h2>
    <p>Planeje uma hora para conhecer o carro. O atendimento é de segunda a sábado, no horário de Brasília.</p>
    <form action="lembrete.php" method="get">
        <label>Modelo
            <select name="modelo" required>
            <?php foreach ($carros as $id => $carro): ?>
                <option value="<?= $id ?>" <?= $id === $ativo ? 'selected' : '' ?>><?= $carro['marca'].' '.$carro['modelo'] ?></option>
            <?php endforeach; ?>
            </select>
        </label>
        <div class="date-row">
            <label>Data
                <input type="date" name="data" required min="<?= $minimo ?>" max="<?= $maximo ?>" aria-describedby="date-note">
            </label>
            <label>Horário
                <select name="hora" required>
                    <option value="">Escolher</option>
                    <?php foreach ($horarios as $hora): ?>
                        <option><?= $hora ?></option>
                    <?php endforeach; ?>
                </select>
            </label>
        </div>
        <small id="date-note" role="status" class="<?= $erro ? 'error' : '' ?>"><?= $erro ? 'Escolha uma data válida, de segunda a sábado, e um horário.' : 'Escolha uma data a partir de amanhã, em até 90 dias.' ?></small>
        <p class="demo">Esta é uma simulação. Você receberá um arquivo de calendário (.ics), sem reserva na loja.</p>
        <button class="btn primary" type="submit">Baixar lembrete <?= icone('baixar') ?></button>
    </form>
</dialog>
