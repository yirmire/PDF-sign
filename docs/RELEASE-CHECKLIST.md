# Checklist RC1 — Yirmire Docs 3.0

Status: candidato em preparação, não autorizado para publicação.

## Portões automatizados
- [ ] Todos os testes da central e editor aprovados no mesmo SHA.
- [ ] Artefato beta contém bootstrap, PDF.js, OCR e licenças.
- [ ] Testar artefato servido por HTTP, não apenas checkout.
- [ ] Validar OCR offline após primeiro uso.
- [ ] Testar atualização de cache da versão anterior e rollback.
- [ ] Revisar dependências diretas e transitivas, inventário e avisos de segurança.

## Validação manual
- [ ] Android Chrome em aparelho físico, câmera, arquivos, exportação e instalação.
- [ ] iOS Safari em aparelho físico, câmera, arquivos, exportação e instalação.
- [ ] Firefox e Safari desktop; teclado, leitor de tela, zoom e contraste.
- [ ] PDFs grandes, protegidos, formulários, arquivos inválidos e fotos reais sem dados pessoais.
- [ ] Revisão independente do cofre, rasterização e modelo de ameaças.
- [ ] Aprovar política de privacidade, termos, responsável e canal de contato.
- [ ] Aprovar identidade e ícones instaláveis.

## Distribuição
Manter noindex e PR em rascunho até autorização. Não publicar por merge simples: os recursos PDF.js e OCR são gerados no build e não estão todos versionados. Configurar publicação a partir do artefato validado, preservar URL do editor e testar rollback. Usar apenas documentos fictícios no beta.

## Evidência registrada em 10/12/2026
- Execução 48554801154: Chromium, Firefox, auditoria e pacote aprovados. WebKit: 25/27 na suíte principal; os dois testes de perda de conexão com a origem passaram. Os dois testes com emulação offline continuam falhando na navegação. Não confundir resultado de origem indisponível com modo avião em iOS.
- Responsável pelo produto: Marlon Vieira da Silva. Canal oficial: souyirmire@gmail.com. Minuta atualizada; revisão jurídica ainda necessária.
- Exigir teste físico em iOS: abrir online, preparar OCR, ativar modo avião, encerrar/reabrir o aplicativo instalado, reconhecer imagem fictícia e gerar PDF; repetir no Safari. Documentar versão do sistema, resultado e eventuais limitações. Não marcar como aprovado sem evidência.
- A publicação permanece bloqueada por falhas da suíte obrigatória; nenhuma exceção automática foi concedida.

## Evidência registrada em 11/12/2026
- Netlify: https://yirmiredocs.netlify.app/ — proprietário confirmou as configurações da branch beta/netlify e funcionamento dos endereços da central e apresentação. Relato exploratório, sem evidência individual por ferramenta. O painel indica acesso público; não tratar como beta fechada autenticada.
- SHA c364e8f9b02166f4d6b8ab2d3fffaa1ddf4c0100: execução 48719695135, Chromium, Firefox e auditoria aprovados; WebKit 26/28, diagnóstico de perda da origem 2/2. Emulação offline ainda falha; não retirar o portão obrigatório.
- Antes de convites, aprovar meio de acesso restrito sem cobrança ou decidir expressamente por teste público limitado. Não divulgar documentos pessoais, não indexar, não ativar pagamentos. Revisão jurídica e teste físico iOS ainda pendentes.

## Diagnóstico de compatibilidade — 11/12/2026
- Execução 48862124276 (583ff78f34579d1a9f3df413a93decc11ba9c04f): Chromium, Firefox e auditoria aprovados; WebKit 27/29 na suíte principal e 2/2 na perda da origem.
- Falha de emulação documentada upstream: https://github.com/microsoft/playwright/issues/42775. O mecanismo setOffline pode impedir navegação mesmo quando um service worker fornece resposta local. O resultado é compatível com os erros observados, mas não prova ausência de defeitos na aplicação.
- Ampliar teste independente para confirmar que a origem está inacessível e reabrir a central em nova aba. Manter os testes originais e o portão de lançamento; não declarar aprovação física em Safari a partir do diagnóstico. Revisar a versão do Playwright quando houver correção upstream.

## Teste físico Android — 11/12/2026
- O fundador relatou ter concluído todas as oito etapas do roteiro offline na hospedagem Netlify (https://yirmiredocs.netlify.app/docs/). Confirmação de execução autodeclarada, não observação independente. Branch da hospedagem: beta/netlify; SHA servido, versão do Android, navegador e modo PWA não verificados neste relato.
- Roteiro executado: abertura online, OCR inicial, modo avião com Wi-Fi desligado, fechamento/reabertura, tentativa de gerar recibo, tentativa de juntar PDFs, novo reconhecimento OCR e retorno online.
- Resultados individuais de reabertura, geração de recibo, junção de PDFs e OCR ainda não informados expressamente. Registrar aprovação ou falha de cada tarefa antes de marcar o teste como aprovado. Não extrapolar para outras ferramentas, instalação PWA ou iOS.

## Aprovação do teste físico offline Android — confirmação em 12/12/2026
Teste realizado em 11/12/2026 pelo fundador, na hospedagem Netlify (https://yirmiredocs.netlify.app/docs/). O fundador confirmou expressamente em 12/12/2026 que todas as quatro operações abaixo funcionaram corretamente no modo avião.

| Operação | Resultado |
| --- | --- |
| Reabertura da central sem internet | Aprovada |
| Criação de recibo offline | Aprovada |
| Junção de PDFs offline | Aprovada |
| Reconhecimento de texto OCR offline após preparação online | Aprovada |

- Resultado: 4/4 operações confirmadas; validação física offline inicial Android aprovada por relato do fundador.
- SHA efetivamente servido, versão do navegador, versão do Android e modo de instalação PWA não foram confirmados. Não extrapolar para o restante da suíte manual Android, iOS ou revisões posteriores do código.
- Manter pendentes a validação física iOS, os testes manuais restantes, a revisão jurídica e de segurança e os portões automatizados de lançamento. Nenhuma autorização de publicação comercial decorre deste registro.
