# Preparação LGPD e segurança — revisão antes da operação comercial
Estado: inventário preliminar, não certificação. Confirmar com responsável e profissional jurídico. Referências: Lei 13.709/2018 (https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm); direitos do titular (https://www.gov.br/anpd/pt-br/assuntos/titular-de-dados).

| Operação | Dados | Destino | Retenção | Pendência |
| --- | --- | --- | --- | --- |
| Recursos locais | PDF, imagens, texto e dados de formulários | Memória do navegador, arquivos baixados | Sessão e dispositivo | Revisão independente de segurança, riscos de extensões e origem |
| Rascunhos, modelos, assinatura e perfil | Conteúdo e preferências | Armazenamento local | Até exclusão pelo usuário, sujeito à limpeza do navegador | Confirmar exclusão e consentimento, testar migração |
| Cache | Código e recursos OCR | CacheStorage | Até atualização/limpeza | Testar atualização e reversão |
| Hospedagem Netlify e Vercel | Dados técnicos de acesso | Provedor | Não confirmada | Conferir contrato, papéis, logs, retenção e transferência internacional |
| Atendimento por e-mail | Endereço e mensagem | Conta de e-mail | Não definida | Aprovar base legal, prazos, acesso, exclusão e procedimentos |

## Portões
- Definir papéis e bases legais por operação, prazos de retenção e fornecedores. Não presumir consentimento para tudo.
- Confirmar obrigações de identificação, contato, segurança e eventual encarregado, conforme aplicabilidade.
- Registrar solicitações de titulares com mínimo de dados; verificar identidade proporcionalmente; encaminhar e responder nos prazos legais aplicáveis.
- Em incidente: suspender a função afetada, preservar evidências técnicas sem arquivos pessoais, avaliar risco e necessidade de comunicação aos titulares e à ANPD; documentar decisões.
- Revisão independente do Vault, Privacy e armazenamento de documentos; revisão dos ativos e dependências; validação iOS física. Não declarar conformidade ou proteção absoluta.
- Manter Netlify como beta pública não indexada até decisão de acesso e aprovação; não confundir noindex com autenticação. Não iniciar cobranças.
