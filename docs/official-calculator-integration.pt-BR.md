# Integração de QA com a Calculadora da Receita Federal

O TributoLab usa a [Calculadora RTC — Regime Regular](https://github.com/ReceitaFederal/calculadora-rtc-regime-regular) como sistema sob teste (SUT). Não replica as regras fiscais oficiais: os contratos, cenários e resultados oficiais permanecem responsabilidade do projeto da Receita Federal.

## Contratos utilizados

Esta integração usa somente rotas descritas no README e Swagger do SUT:

- `POST /api/calculadora/regime-geral`
- `POST /api/calculadora/observabilidade/regime-geral`

O cenário em `tests/fixtures/rfb-observability-operation.json` e seu baseline foram transcritos dos exemplos oficiais publicados. O endpoint de observabilidade é especialmente útil para QA porque pode retornar HTTP 200 com erros por item; portanto, o teste valida `estadoItem`, o código de erro e os valores selecionados do resultado, não somente o status HTTP.

A suíte também cobre o comportamento de rejeição integral de `POST /regime-geral`, a consulta do erro `REG-011`, classificações CBS/IBS, metadados de Imposto Seletivo para NCM e o exemplo oficial de base unificada de 2027. Esses contratos são obtidos exclusivamente do Swagger da instância do SUT e de `docs/exemplos.md` do repositório oficial.

## Executar contra o SUT local

O SUT requer Java 25, Maven Wrapper e a geração prévia do SQLite via Flyway. Siga o README oficial para clonar, executar a migração e iniciar o perfil `offline`. Ele fica disponível em `http://localhost:8080/api`.

Com o SUT em execução, use:

```powershell
$env:RFB_CALCULATOR_BASE_URL = 'http://localhost:8080/api/calculadora'
npm run test:sut
```

Sem essa variável, o teste SUT é marcado como *skipped*. Isso mantém o projeto executável localmente e na CI sem instalar ou iniciar uma cópia não controlada do sistema oficial.

## Baseline e regressão

`rfb-observability-baseline.json` não exige igualdade integral da resposta: ele fixa apenas os campos relevantes e documentados do cenário. O relatório HTML do Playwright mostra, em caso de falha, cada caminho, valor esperado e valor recebido. Atualize o baseline apenas após avaliar a alteração com uma versão identificada do SUT e registrar a justificativa no controle de mudanças.

Para comparar versões, execute o mesmo `npm run test:sut` apontando `RFB_CALCULATOR_BASE_URL` para cada instância/versão. Um resultado diferente do baseline é uma diferença a ser investigada, não uma regra fiscal criada pelo TributoLab.
