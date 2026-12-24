<?php
declare(strict_types=1);

// Estoque demonstrativo. Ano, preço e quilometragem são fictícios.
return [
    'porsche' => [
        'marca' => 'Porsche', 'modelo' => '911 GT3 RS', 'ano' => '2025',
        'km' => '1.250', 'preco' => '3.290.000', 'cor' => 'Laranja lava',
        'cv' => '525', 'tempo' => '3,2', 'max' => '296',
        'motor' => 'Boxer 4.0 de 6 cilindros', 'cambio' => 'PDK de 7 marchas',
        'torque' => '465 Nm', 'tracao' => 'Traseira',
        'texto' => 'O seis-cilindros aspirado fica atrás do eixo traseiro. A asa ajustável e as saídas de ar sobre as rodas dianteiras ajudam a manter o carro colado ao asfalto nas curvas.',
        'alt' => 'Porsche 911 GT3 RS laranja com rodas pretas e asa traseira, diante de montanhas com neblina.',
        'fonte' => 'https://www.porsche.com/brazil/pt/models/911/911-gt3-rs/911-gt3-rs/',
    ],
    'ferrari' => [
        'marca' => 'Ferrari', 'modelo' => '296 GTB', 'ano' => '2024',
        'km' => '2.100', 'preco' => '3.890.000', 'cor' => 'Vermelho Rosso Corsa',
        'cv' => '830', 'tempo' => '2,9', 'max' => '>330',
        'motor' => 'V6 3.0 biturbo híbrido', 'cambio' => 'F1 DCT de 8 marchas',
        'torque' => '740 Nm', 'tracao' => 'Traseira',
        'texto' => 'Na 296 GTB, o motor elétrico pode mover o carro sozinho. No modo Qualify, ele trabalha junto com o V6 biturbo para entregar os 830 cv às rodas traseiras.',
        'alt' => 'Ferrari 296 GTB vermelha com pinças de freio amarelas em uma estrada de montanha.',
        'fonte' => 'https://www.ferrari.com/content/dam/ferrari-fcom/old/pdf/CS_296_GTB_final_gbr.pdf#page=15',
    ],
    'mclaren' => [
        'marca' => 'McLaren', 'modelo' => '750S', 'ano' => '2025',
        'km' => '890', 'preco' => '4.190.000', 'cor' => 'Prata metálico',
        'cv' => '750', 'tempo' => '2,8', 'max' => '332',
        'motor' => 'V8 4.0 biturbo', 'cambio' => 'SSG de 7 marchas',
        'torque' => '800 Nm', 'tracao' => 'Traseira',
        'texto' => 'O V8 biturbo fica logo atrás dos dois ocupantes. A estrutura de fibra de carbono mantém o peso baixo e o aerofólio traseiro muda de ângulo durante a frenagem.',
        'alt' => 'McLaren 750S prata com rodas grafite em uma estrada à beira-mar.',
        'fonte' => 'https://www.mclaren.com/cars/gl_en/750s',
    ],
];
