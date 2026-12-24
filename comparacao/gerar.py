"""Monta os dois comparadores autônomos a partir dos index.html de exportar.py."""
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
    resultado = re.sub(r'@(logo|archivo|manrope|barlow|quantidade|dados|carregador)@',
                       lambda m: campos[m[1]], modelo)
    avisos = '<script type="application/json" id="licencas-fontes">' + serializar(list(licencas))
    return resultado.replace('</body>', avisos + '</script>\n</body>', 1)


def main():
    modelo = Path(__file__).with_name('modelo.html').read_text(encoding='utf-8')
    if any(slot not in modelo for slot in ('@dados@', '@carregador@', '</body>')):
        raise ValueError('Faltam os espaços para os dados, o carregador ou os créditos.')
    pastas = [RAIZ / nome for nome in VERSOES]
    for n in (2, 3):
        destino = pastas[n - 1] / 'comparar.html'
        if destino.resolve() != destino:
            raise ValueError(f'Destino indireto: {destino}')
        conteudo = gerar(modelo, pastas[:n])
        destino.write_bytes(conteudo.encode('utf-8'))
        print(f'{destino.relative_to(RAIZ)} ({destino.stat().st_size / 1e6:.2f} MB)')


if __name__ == '__main__':
    main()
