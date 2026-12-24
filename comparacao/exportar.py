"""Gera os três index.html a partir do PHP, sem servidor ou serviços externos.

Na raiz do repositório, rode python3 comparacao/exportar.py com PHP 8.4 no PATH.
Também aceita --php CAMINHO ou --container NOME (contêiner Linux já em execução
com sh, tar e PHP). O modo Docker só copia as fontes para uma pasta temporária.
"""

import argparse
import io
from pathlib import Path
import re
import shutil
import subprocess
import tarfile


RAIZ = Path(__file__).resolve().parents[1]
VERSOES = ('apex-original', 'apex-frontend', 'apex-motion')


def renderizar(pasta, php, container):
    # O PHP usa filemtime() dos scripts e estilos. As mídias não precisam ser copiadas.
    entrada = None
    if container:
        dados = io.BytesIO()
        with tarfile.open(fileobj=dados, mode='w') as pacote:
            for padrao in ('*.php', 'assets/css/*.css', 'assets/js/*.js'):
                for arquivo in pasta.glob(padrao):
                    pacote.add(arquivo, arcname=arquivo.relative_to(pasta), recursive=False)
        entrada = dados.getvalue()
        comando = ['docker', 'exec', '-i', container, 'sh', '-ec', '''
            dir=$(mktemp -d)
            trap 'rm -rf -- "$dir"' EXIT
            cd "$dir"
            tar -xf -
            php -d display_errors=stderr index.php
        ''']
    else:
        comando = [php, '-d', 'display_errors=stderr', 'index.php']
    processo = subprocess.run(comando, cwd=pasta, input=entrada, stdout=subprocess.PIPE, check=True)
    return processo.stdout.decode('utf-8').replace('\r\n', '\n')


def adaptar(html, script):
    # A página estática usa os diálogos e o carrossel locais. Os endereços
    # externos dos fabricantes e o crédito de autoria continuam disponíveis.
    # Em file://, carregue as fontes pelo CSS. O preload com CORS exige HTTP.
    html = re.sub(r'^[ \t]*<link rel="preload" as="font"[^>]*>\n', '', html, flags=re.M)
    html = re.sub(r'(assets/[\w./-]+\.(?:css|js))\?v=\d+', r'\1', html)
    html = re.sub(r'href="(?:\?[^"#]*|\./)(#[\w-]+)"', r'href="\1"', html)
    html = re.sub(r' (?:min|max)="\d{4}-\d{2}-\d{2}"', '', html)
    html = html.replace('action="lembrete.php" method="get"', 'action="#visita" method="dialog"')
    html = html.replace('</body>', '<script>\n' + script + '\n</script>\n</body>', 1)
    if ('action="#visita"' not in html or '<!doctype html>' not in html.lower()
            or 'lembrete.php"' in html or '<?php' in html or '?v=' in html):
        raise ValueError('O formato da página mudou. Revise a exportação antes de publicar.')
    return html


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    origem = cli.add_mutually_exclusive_group()
    origem.add_argument('--php', default='php', help='Caminho do executável PHP CLI')
    origem.add_argument('--container', help='Nome de um contêiner local com PHP CLI')
    args = cli.parse_args()
    php = shutil.which(args.php)
    if not php and not args.container:
        cli.error('PHP não encontrado. Informe --php CAMINHO ou --container NOME.')
    if php:
        php = str(Path(php).resolve())
    script = Path(__file__).with_name('offline.js').read_text(encoding='utf-8').rstrip()
    paginas = {}
    for versao in VERSOES:
        html = renderizar(RAIZ / versao, php, args.container)
        paginas[versao] = adaptar(html, script)
    for nome, pagina in paginas.items():
        destino = RAIZ / nome / 'index.html'
        destino.write_bytes(pagina.encode('utf-8'))
        print(destino.relative_to(RAIZ))


if __name__ == '__main__':
    main()
