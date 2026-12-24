# Yirmire Docs 3.0 — beta experimental

## Executar localmente
Na raiz do repositório, execute `bash scripts/install-ocr.sh` e `bash scripts/install-pdf-engine.sh` e depois `python3 -m http.server 8080`. Abra http://localhost:8080/docs/. O editor original permanece em /index.html. Para testar a distribuição, use o artefato gerado pelo workflow Docs browser tests. Não abra arquivos sensíveis nesta fase.

## Ferramentas
Organização de PDFs, scanner JPEG/PNG, perspectiva manual, OCR em português, extração de texto de PDFs, análise de datas/valores, comparação textual, quatro modelos de documentos com marca, SmartFlow, calendário ICS, cofre portátil YDV1, remoção por rasterização. O OCR precisa dos componentes provisionados no build. O cache offline pode ser removido pelo navegador.

## Dados e limites
Processamento local; hospedagem pode registrar acessos. Perfil opcional em localStorage sem criptografia; exclusão na interface. Cofre AES-GCM/PBKDF2 sem recuperação de senha, não substitui backup. Redação rasteriza todas as páginas e remove recursos interativos, mas exige revisão visual. Assinaturas são visuais, não certificadas. PDF copiado pode perder recursos e assinaturas digitais. Fontes padrão têm limitações de caracteres. Não há promessa de eliminação segura de dados da memória ou do disco.

## Portões de lançamento
- Validar migração da central para PDF.js 6.5.438; migrar também o editor original 3.4.120 antes da produção.
- Revisar CSP, dependências OCR e licenças, origem compartilhada no GitHub Pages, armazenamento, cache e atualizações.
- Testar exportações, arquivos inválidos e grandes, OCR e perspectiva em fotos reais, dispositivos físicos e editor original.
- Revisão independente de criptografia e remoção de dados.
- Definir responsável, canal de privacidade, política definitiva e revisão LGPD.
- Validar distribuição, domínio, ícones PWA e metadados; remover noindex somente após autorização de publicação.

## Premium Experience 3.1
A central e o editor apontam para o mesmo manifesto, com início em /docs/ e escopo na raiz da hospedagem do projeto. Os service workers da central e editor permanecem independentes para reduzir riscos de migração de cache; o botão em Ajustes prepara e verifica os recursos do editor. Instalações anteriores podem continuar separadas dependendo do navegador. Testar migração, abertura em modo instalado e offline em aparelhos físicos antes de anunciar unificação completa. A preferência de tema é compartilhada localmente; páginas e superfícies de assinatura não são invertidas. Não há armazenamento novo de documentos nem cobrança.

## PDF Professional 3.2 — primeira etapa
Organizar páginas: miniaturas locais, ordem por botões, rotação adicional, exclusão com restauração da seleção original e exportação de nova cópia PDF. Exportação de uma página por vez em PNG/JPEG (máximo de 1800 px no maior lado, escala limitada a 3). Limite inicial de 50 páginas e 40 MB; sem armazenamento persistente ou envio de arquivos. PDFs protegidos, formulários e assinaturas digitais não são preservados como garantia. Compressão e exportação em lote não implementadas. Validar em dispositivos físicos e nos três navegadores antes de publicar.

## PDF Professional 3.2.1 — Compressão
O modo estrutural regrava com object streams sem rasterizar, mas não garante preservação de assinaturas digitais ou formulários. Três perfis por imagem exigem consentimento explícito e rasterizam páginas em JPEG, perdendo texto pesquisável e recursos interativos. Limites: 40 MB, até 300 páginas estruturais ou 30 rasterizadas, canvas de até 4 megapixels. Compara bytes reais e só oferece download se houver redução. O original não é alterado. Cancelamento cooperativo entre etapas; processamento pesado pode atrasar a resposta ao botão. Validar em aparelhos físicos. Não há garantia de redução para todo PDF.
