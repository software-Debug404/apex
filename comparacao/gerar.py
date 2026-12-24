"""Monta os comparadores offline ou a versão para hospedagem a partir de exportar.py."""
import argparse
import base64
import json
import re
from pathlib import Path
from urllib.parse import unquote, urlsplit


RAIZ = Path(__file__).resolve().parents[1]
VERSOES = ('apex-original', 'apex-frontend', 'apex-motion')
CAPA = {'logo': 'img/apex.svg', 'archivo': 'fonts/archivo.woff2',
        'manrope': 'fonts/manrope.woff2', 'barlow': 'fonts/barlowcondensed.woff2'}
TIPOS = {'.avif': 'image/avif', '.svg': 'image/svg+xml',
         '.woff2': 'font/woff2', '.js': 'text/javascript'}

# Os AVIF e os scripts ficam no HTML. Guarde apenas o caminho dos WebP de
# reserva para não duplicar o peso das fotos nas vitrines incorporadas.
CARREGADOR = r"""
const pagina = (() => {
  const fontes = document.getElementById('estilos-apex').textContent.match(/data:font\/woff2;base64,[A-Za-z0-9+/=]+/g);
  const arquivos = @arquivos@;
  const resolver = texto => texto.replace(/@@apex-(\d+)@@/g, (_, i) => arquivos[i]);
  arquivos.forEach((item, i) => {
    if (Number.isInteger(item.fonte)) {
      arquivos[i] = fontes[item.fonte];
    } else if (item.webp) {
      arquivos[i] = new URL(item.webp, document.baseURI).href.replaceAll('&', '&amp;').replaceAll('"', '&quot;');
    } else if (Array.isArray(item)) {
      const css = resolver(item[0]);
      arquivos[i] = 'data:text/css;charset=utf-8,' + encodeURIComponent(css).replaceAll("'", '%27');
    }
  });
  return indice => resolver(paginas[indice]);
})();
"""


def serializar(valor):
    # Evita que o HTML de uma versão feche o script do comparador.
    return json.dumps(valor, ensure_ascii=False, separators=(',', ':')).replace('<', r'\u003c')


def local(raiz, caminho):
    arquivo = caminho.resolve(strict=True)
    if raiz not in arquivo.parents:
        raise ValueError(f'Arquivo fora da pasta permitida: {caminho}')
    return arquivo


def uri(arquivo):
    tipo = TIPOS[arquivo.suffix.lower()]
    return f'data:{tipo};base64,' + base64.b64encode(arquivo.read_bytes()).decode('ascii')


def vitrine(pasta, arquivos):
    assets = pasta / 'assets'

    def recurso(url, origem):
        partes = urlsplit(url)
        if partes.scheme or partes.netloc or not partes.path:
            raise ValueError(f'Recurso não local em {pasta.name}: {url}')
        arquivo = local(assets, origem / unquote(partes.path))
        if arquivo.suffix == '.webp':
            dado = arquivo.relative_to(pasta).as_posix()
        elif arquivo.suffix == '.css':
            # Registre as fontes e imagens antes do CSS que precisa delas.
            css = arquivo.read_text(encoding='utf-8')

            def referencia(match):
                alvo = match[2]
                if alvo.startswith('#'):
                    return match[0]
                return 'url("' + recurso(alvo, arquivo.parent) + '")'

            css = re.sub(r"""url\(\s*(['"]?)([^'")]+?)\1\s*\)""", referencia, css)
            dado = (css,)
        else:
            dado = uri(arquivo)
        indice = arquivos.setdefault(dado, len(arquivos))
        sufixo = '#' + partes.fragment if partes.fragment else ''
        return f'@@apex-{indice}@@' + sufixo

    # Somente os elementos que carregam arquivos. Âncoras, créditos e links
    # dos fabricantes permanecem no documento de cada versão.
    def incorporar(tag):
        return re.sub(r"""(\s(?:href|src|srcset)\s*=\s*)(['"])(.*?)\2""",
                      lambda m: m[1] + m[2] + recurso(m[3], pasta) + m[2], tag[0])

    html = local(pasta, pasta / 'index.html').read_text(encoding='utf-8')
    html = re.sub(r'<(?:link|script|source|img)\b[^>]*>', incorporar, html)
    return html.replace('<head>', '<head><base href="about:srcdoc">', 1)


def preencher(modelo, campos):
    return re.sub(r'@([a-z]+)@', lambda m: campos[m[1]], modelo)


def gerar(modelo, pastas):
    arquivos = {}
    paginas = [vitrine(pasta, arquivos) for pasta in pastas]
    licencas = dict.fromkeys(local(pasta / 'assets', fonte).read_text(encoding='utf-8')
                            for pasta in pastas
                            for fonte in sorted((pasta / 'assets/fonts').glob('*-LICENSE.txt')))
    capa = pastas[0] / 'assets'
    campos = {chave: uri(local(capa, capa / nome)) for chave, nome in CAPA.items()}
    # A capa já declara as mesmas três fontes em @font-face.
    fontes = {campos[chave]: i for i, chave in enumerate(re.findall(r'@(archivo|manrope|barlow)@', modelo))}
    recursos = []
    for item in arquivos:
        if item in fontes:
            recursos.append({'fonte': fontes[item]})
        elif isinstance(item, str) and item.endswith('.webp'):
            recursos.append({'webp': item})
        else:
            recursos.append(item)
    campos['quantidade'] = str(len(pastas))
    campos['dados'] = serializar(paginas)
    campos['carregador'] = CARREGADOR.strip().replace('@arquivos@', serializar(recursos))
    campos['metas'] = ''
    campos['atributo'] = 'srcdoc'
    resultado = preencher(modelo, campos)
    avisos = '<script type="application/json" id="licencas-fontes">' + serializar(list(licencas))
    return resultado.replace('</body>', avisos + '</script>\n</body>', 1)


def vitrine_web(pasta, nome, arquivos):
    """Agrupa por versão os estilos e os scripts, na ordem do HTML exportado."""
    assets = pasta / 'assets'
    html = local(pasta, pasta / 'index.html').read_text(encoding='utf-8')
    for tipo, padrao in (
        ('css', r'<link rel="stylesheet" href="assets/(css/[\w-]+\.css)">'),
        ('js', r'<script src="assets/(js/[\w-]+\.js)" defer></script>'),
    ):
        urls = re.findall(padrao, html)
        if not urls:
            raise ValueError(f'Faltam referências de {tipo} em {pasta.name}.')
        caminho = f'{tipo}/{nome}.{tipo}'
        blocos = [local(assets, assets / url).read_bytes() for url in urls]
        if tipo == 'css':
            # O quadro deve ter seu layout já na primeira pintura. Uma folha externa
            # pode chegar depois de o iframe ter mostrado a vitrine sem estilos.
            css = b'\n'.join(blocos).decode('utf-8')
            if '</style' in css.lower() or '@import' in css.lower():
                raise ValueError(f'Confira a folha de estilos de {pasta.name}.')
            css = re.sub(r"""(url\(\s*['"]?)\.\./""", r'\1', css)
            html = re.sub(padrao, lambda m: '<style>\n' + css + '\n</style>'
                          if m[1] == urls[0] else '', html)
        else:
            arquivos[caminho] = b'\n;\n'.join(blocos)
            html = re.sub(padrao, lambda m: m[0].replace('assets/' + m[1], caminho)
                          if m[1] == urls[0] else '', html)
    html = html.replace('assets/img/', 'img/')
    if 'assets/' in html:
        raise ValueError(f'Recurso sem destino na publicação de {pasta.name}.')
    imagens = re.findall(r'"(img/[\w-]+\.(?:svg|avif|webp))"', html)
    licencas = [url.replace('.woff2', '-LICENSE.txt') for url in CAPA.values() if url.endswith('.woff2')]
    for caminho in sorted(set(imagens + licencas + list(CAPA.values()))):
        conteudo = local(assets, assets / caminho).read_bytes()
        if arquivos.setdefault(caminho, conteudo) != conteudo:
            raise ValueError(f'Use o mesmo arquivo nas três vitrines: {caminho}')
    arquivos[nome + '.html'] = html.encode('utf-8')
    return 'assets/' + nome + '.html'


def publicar(modelo, pastas, destino):
    """Gera somente os recursos públicos. Cada iframe usa URLs relativas à sua pasta."""
    if destino.exists() and (not destino.is_dir() or any(destino.iterdir())):
        raise ValueError('Use uma pasta de publicação nova ou vazia.')
    arquivos = {}
    paginas = [vitrine_web(pasta, pasta.name.split('-')[-1], arquivos) for pasta in pastas]
    campos = {chave: 'assets/' + nome for chave, nome in CAPA.items()}
    campos['quantidade'] = str(len(paginas))
    campos['dados'] = serializar(paginas)
    campos['carregador'] = 'const pagina = indice => paginas[indice];'
    campos['atributo'] = 'src'
    campos['metas'] = """<link rel="canonical" href="https://cowboydev.com.br/apex/">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="pt_BR">
  <meta property="og:title" content="Apex · Comparar versões da vitrine de esportivos">
  <meta property="og:description" content="Explore três versões da Apex e compare as animações de Porsche, Ferrari e McLaren lado a lado.">
  <meta property="og:url" content="https://cowboydev.com.br/apex/">
  <meta property="og:image" content="https://cowboydev.com.br/apex/assets/img/porsche.webp">
  <link rel="preload" as="font" type="font/woff2" href="assets/fonts/manrope.woff2" crossorigin>
  <link rel="preload" as="image" type="image/avif" href="assets/img/porsche.avif" fetchpriority="high">"""
    for caminho, dados in arquivos.items():
        alvo = destino / 'assets' / caminho
        alvo.parent.mkdir(exist_ok=True, parents=True)
        alvo.write_bytes(dados)
    (destino / 'index.html').write_bytes(preencher(modelo, campos).encode('utf-8'))
    print(f'Publicação da Apex gerada em {destino} ({len(arquivos) + 1} arquivos).')


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--publicar', type=Path, metavar='PASTA',
                     help='Gerar a versão web em uma pasta vazia, sem alterar os comparadores offline.')
    opcoes = cli.parse_args()
    modelo = Path(__file__).with_name('modelo.html').read_text(encoding='utf-8')
    if any(slot not in modelo for slot in ('@dados@', '@carregador@', '</body>')):
        raise ValueError('Faltam os espaços para os dados, o carregador ou os créditos.')
    pastas = [RAIZ / nome for nome in VERSOES]
    if opcoes.publicar:
        publicar(modelo, pastas, opcoes.publicar)
        return
    for n in (2, 3):
        destino = pastas[n - 1] / 'comparar.html'
        if destino.resolve() != destino:
            raise ValueError(f'Destino indireto: {destino}')
        conteudo = gerar(modelo, pastas[:n])
        destino.write_bytes(conteudo.encode('utf-8'))
        print(f'{destino.relative_to(RAIZ)} ({destino.stat().st_size / 1e6:.2f} MB)')


if __name__ == '__main__':
    main()
