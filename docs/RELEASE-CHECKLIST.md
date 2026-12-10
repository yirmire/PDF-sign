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
