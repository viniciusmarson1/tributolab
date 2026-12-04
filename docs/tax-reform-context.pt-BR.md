# Contexto tributário e escopo didático

O TributoLab é uma ferramenta de engenharia e qualidade para simular cenários. A versão inicial **não executa apuração fiscal oficial**, não calcula créditos, regimes específicos, transição, não cumulatividade, obrigações acessórias ou qualquer outra regra além da multiplicação direta abaixo.

## Regra implementada

Para cada tributo, o motor calcula `valor em centavos × alíquota em pontos-base ÷ 10.000`. O resultado é arredondado para centavos pelo critério *half up*: frações de meio centavo ou mais são arredondadas para cima.

As alíquotas são recebidas em pontos-base: `10` representa `0,1%`; `90` representa `0,9%`. A versão aplicada (`direct-rate-educational-v1`) e sua vigência são expostas pelo módulo `tax-rules`, preparado para futuras regras fundamentadas em documentação oficial.

Antes de uso fiscal, as regras devem ser especificadas e validadas com fontes oficiais competentes.
