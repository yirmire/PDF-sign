# Distribuição Yirmire Docs 3.0

## Estado atual
O PR experimental não publica o site. O workflow Docs browser tests gera um artefato beta após testes. O job de auditoria produz um relatório separado; a existência do artefato não significa aprovação da auditoria.

## Compilação local
Em ambiente Linux com Node 22, npm e ImageMagick:
```sh
bash scripts/build-icons.sh
bash scripts/install-ocr.sh
bash scripts/install-pdf-engine.sh
bash scripts/package-beta.sh
python3 -m http.server 8080 --directory beta
```
Validar / e /docs/ antes de compartilhar. Não abrir diretamente via file://.

## Publicação futura via GitHub Pages
1. Aprovar todos os portões de RELEASE-CHECKLIST.md no mesmo SHA.
2. Confirmar configuração atual de Pages e guardar o artefato anterior para rollback.
3. Configurar Pages com GitHub Actions como origem somente após autorização.
4. Criar workflow de publicação manual, restrito à branch principal, com ambiente github-pages e aprovação humana quando disponível. Reexecutar build, auditoria e testes; publicar apenas o diretório beta validado com upload-pages-artifact e deploy-pages.
5. Preservar /PDF-sign/ e /PDF-sign/docs/; verificar HTTPS, service workers e URLs depois da publicação.
6. Manter noindex até decisão explícita de lançamento público.

Não configurar publicação automática a partir de pull requests. Não enviar arquivos de usuários ao CI. Os recursos OCR e PDF.js são gerados durante o build e um merge simples não constitui uma distribuição válida.

## Auditoria
npm audit verifica avisos conhecidos no grafo resolvido das dependências declaradas, não a segurança integral do código nem a correspondência binária dos arquivos vendorizados. Revisar licenças, proveniência, integridade, dependências transitivas e lockfiles de build antes de publicar. Falhas de rede ou auditoria são bloqueios, não aprovação.
