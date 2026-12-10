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
