# Apex · Esportivos

**Três versões da mesma concessionária fictícia, lado a lado.** Escolha um Porsche, uma Ferrari ou um McLaren e compare como cada interface apresenta o carro, abre a ficha e mostra a aceleração.

[**Comparar as três versões online**](https://cowboydev.com.br/apex/) · [**Baixar o projeto completo em ZIP**](https://github.com/software-Debug404/apex/archive/refs/heads/main.zip) · [Ver o vídeo de 24 segundos](docs/apex-tres-versoes.mp4) · [Arquivo HTML do comparador](apex-motion/comparar.html)

![Abertura da Apex em três colunas. À esquerda e no centro, o Porsche laranja. À direita, o desenho da carroceria antes de revelar a fotografia.](docs/apex-tres-versoes.jpg)

## Como comparar

1. Abra [cowboydev.com.br/apex/](https://cowboydev.com.br/apex/). Para comparar offline, extraia o ZIP e abra o **index.html** da raiz. Se preferir um único arquivo, acesse [comparar.html](apex-motion/comparar.html) e clique em **Download raw file** no GitHub. O arquivo inclui as três páginas, as imagens, as fontes e os scripts.
2. Clique em **Ver sequência**. Em 24 segundos, o comparador apresenta os três esportivos, percorre o estoque, abre a ficha e mostra os tempos de 0 a 100 km/h. Pressione **Esc** para interromper.
3. Alterne entre **Computador** e **Celular**. Clique em **Ampliar** para explorar uma versão. Use **Voltar à comparação** ou **Esc** para retornar.
4. Use os controles inferiores para repetir a mesma ação em todas as colunas. Também dá para interagir com cada vitrine separadamente.

O comparador funciona offline com JavaScript habilitado. Em navegadores com suporte a AVIF, as fotos vêm incorporadas no próprio HTML. Para navegadores que usam WebP, preserve também a pasta `assets/img/` junto de cada `comparar.html`. Para ver apenas as duas primeiras versões, abra [Original e Frontend](apex-frontend/comparar.html).

## Da composição ao movimento

O Pensar reúne as orientações de criação e desenvolvimento usadas no estudo. As três colunas preservam etapas reais da Apex. Todas apresentam o mesmo estoque e a mesma identidade visual.

| Versão | Etapa do projeto | O que experimentar |
| --- | --- | --- |
| [01 · Original](apex-original/) | Primeira implementação com **`$pensar-complete`** | Avance para a Ferrari e veja o recorte da imagem, o título e a troca de dados. A comparação de desempenho usa uma tabela. |
| [02 · Frontend](apex-frontend/) | Revisão que passou a ser a referência de movimento de **`$pensar-frontend`** | Observe os faróis, os contadores e a entrada do estoque. Escolha um carro para repetir a arrancada no velocímetro. |
| [03 · Motion](apex-motion/) | Aplicação de **`$pensar-motion`** sobre a revisão | Arraste a linha entre desenho e foto. Abra uma ficha pelo cartão e controle o tempo da arrancada no circuito. |

### Do desenho à foto

Em **Motion**, clique em **Ver desenho**. A divisória desliza sobre a carroceria enquanto as rodas, os faróis e o teto permanecem alinhados. Os [contornos em SVG](apex-motion/tracado.php) usam as mesmas coordenadas das três imagens. Troque de modelo com a divisão aberta para examinar os carros no mesmo ponto.

### De 0 a 100 km/h

O mesmo comando abre a tabela na Original e inicia a simulação nas outras versões. Na Motion, o [circuito em Canvas](apex-motion/assets/js/aceleracao.js), as luzes e o ponteiro acompanham o tempo. Pause no meio da arrancada, arraste o marcador para trás e retome. As setas do teclado ajustam o tempo em passos de 0,01 s.

Os tempos finais seguem as fichas dos fabricantes. As velocidades intermediárias são estimativas ilustrativas. Com movimento reduzido, as informações ficam disponíveis sem reprodução automática.

![Comparador em modo celular com as três versões da Apex em telas verticais.](docs/apex-celular.jpg)

## Código e manutenção

Cada pasta inclui a implementação em PHP e uma versão estática que abre pelo próprio `index.html`. Veja os guias de [Original](apex-original/README.md), [Frontend](apex-frontend/README.md) e [Motion](apex-motion/README.md). Os estilos, scripts, imagens AVIF e WebP e fontes WOFF2 ficam em cada pasta para que as versões possam ser usadas separadamente.

Para executar as páginas PHP, abra um terminal na raiz do projeto com PHP 8.4 disponível e use o servidor local de desenvolvimento.

```sh
php -S 127.0.0.1:8080
```

Abra o [comparador](http://127.0.0.1:8080/), a [Original](http://127.0.0.1:8080/apex-original/index.php), a [Frontend](http://127.0.0.1:8080/apex-frontend/index.php) ou a [Motion](http://127.0.0.1:8080/apex-motion/index.php). A navegação por links e o agendamento de demonstração também funcionam sem JavaScript na versão PHP.

### Regenerar as páginas e os comparadores

Edite as fontes em PHP, CSS e JavaScript. Ao trocar uma foto, atualize os arquivos `.avif` e `.webp` de mesmo nome e dimensões nas três versões. Depois, na raiz do repositório, execute os dois comandos com Python 3 e PHP 8.4. No Windows, use `py -3` no lugar de `python3`.

```sh
python3 comparacao/exportar.py
python3 comparacao/gerar.py
```

O [exportador](comparacao/exportar.py) renderiza as três páginas e incorpora a [geração local do calendário](comparacao/offline.js). Ele também aceita `--php CAMINHO` ou `--container NOME` para um contêiner Linux em execução com PHP, tar e sh. O [gerador](comparacao/gerar.py) reúne as páginas no [modelo do comparador](comparacao/modelo.html), inclui os recursos compartilhados e grava os dois arquivos `comparar.html`.

### Publicar o comparador em `/apex/`

1. Depois de regenerar as páginas, abra `apex-motion/comparar.html` e teste **Próximo carro**, **Abrir ficha** e **Ampliar**.
2. Faça uma cópia da versão publicada. Envie somente os cinco arquivos da tabela para a pasta pública `apex/`. Crie as subpastas caso ainda não existam.
3. Confira a URL pública em uma janela privada. O comparador publicado é estático e mantém as imagens AVIF, as fontes e os scripts dentro do HTML. Os quatro WebP atendem navegadores sem AVIF.

| Arquivo de origem | Destino público |
| --- | --- |
| `apex-motion/comparar.html` | `apex/index.html` |
| `apex-motion/assets/img/porsche.webp` | `apex/assets/img/porsche.webp` |
| `apex-motion/assets/img/ferrari.webp` | `apex/assets/img/ferrari.webp` |
| `apex-motion/assets/img/mclaren.webp` | `apex/assets/img/mclaren.webp` |
| `apex-motion/assets/img/cockpit.webp` | `apex/assets/img/cockpit.webp` |

Renomeie apenas a cópia enviada. O `index.html` da raiz do repositório redireciona para a estrutura de desenvolvimento. Preserve a configuração da hospedagem e mantenha o repositório, os geradores, os fontes PHP e as cópias de segurança fora da pasta pública. Se o provedor oferecer ajustes de cache, use revalidação no HTML e cache curto nas fotos, pois seus nomes se repetem a cada atualização.

### Sobre a demonstração

A Apex é fictícia. Preço, ano e quilometragem são dados de exemplo. **Agendar visita** cria um lembrete `.ics` no horário de Brasília, sem enviar uma reserva. Não há cadastro, banco de dados ou pagamento.

As imagens foram geradas com IA e podem apresentar diferenças de acabamento. Dados de referência da [Porsche](https://www.porsche.com/brazil/pt/models/911/911-gt3-rs/911-gt3-rs/), da [Ferrari](https://www.ferrari.com/content/dam/ferrari-fcom/old/pdf/CS_296_GTB_final_gbr.pdf#page=15) e da [McLaren](https://www.mclaren.com/cars/gl_en/750s). Os templates e as mídias de pesquisa ficam fora deste repositório. As fontes Archivo, Barlow Condensed e Manrope acompanham suas [licenças SIL Open Font License](apex-motion/assets/fonts/).

Feito com ♥ [CowBoyDev](https://cowboydev.com.br/).
