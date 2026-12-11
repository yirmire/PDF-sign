# Protocolo de beta fechada — Yirmire Docs 3.0

Estado: planejamento, não autorização de publicação.
Público sugerido: 10–20 adultos convidados, com variedade de aparelhos e experiência digital.
Usar somente documentos fictícios. Não enviar PDFs, fotos, senhas, assinaturas ou textos pessoais no feedback. Um link público não constitui controle de acesso; para uma beta efetivamente fechada, escolher hospedagem com autenticação ou distribuir o artefato a testadores autorizados.

## Roteiro de 20–30 minutos
1. Abrir central, procurar uma ferramenta e navegar pelo teclado quando possível.
2. Juntar e extrair páginas de PDFs fictícios; verificar quantidade e ordem.
3. Digitalizar imagem fictícia, corrigir perspectiva e reconhecer texto em português; comparar com original.
4. Criar recibo fictício e inserir assinatura visual fictícia no editor; conferir exportação.
5. Criptografar arquivo de teste e descriptografar; testar senha errada sem compartilhar senha.
6. Rasterizar PDF fictício com trecho ocultado; verificar visualmente e tentar selecionar/copiar texto ocultado.
7. Exportar lembrete ICS; conferir data no calendário sem importar dados pessoais.
8. Instalar PWA quando disponível, testar novamente após perda de conexão e reinício do aplicativo. Registrar separadamente modo navegador e instalado.
9. Apagar rascunhos, modelos e perfil de teste; confirmar o comportamento esperado.

## Relato de problema
- Identificador aleatório do participante, sem nome obrigatório.
- Versão/SHA, sistema operacional, navegador, modelo de aparelho (opcional).
- Ferramenta, passos de reprodução, resultado esperado e observado.
- Gravidade: crítica (perda de dados, exposição, corrupção ou resultado incorreto silencioso), alta (fluxo essencial bloqueado), média (contorno disponível), baixa (visual).
- Captura de tela apenas com dados fictícios e sem identificadores pessoais.
- Tempo aproximado da tarefa e facilidade de uso de 1 a 5.

## Critérios de saída
- Nenhuma falha crítica ou alta sem resolução e reteste.
- Todos os portões automatizados no SHA candidato aprovados.
- Testes físicos Android e iOS documentados, incluindo offline e instalação.
- Revisão independente de segurança, definição de responsável e contato, revisão jurídica.
- Aprovação humana explícita antes de promover RC1 ou divulgar publicamente.
- Não afirmar suporte offline em Safari enquanto não comprovado.
- Se houver falha de privacidade ou corrupção, interromper a beta e preservar apenas logs técnicos sem documentos pessoais.

## Métricas
Registrar quantidade de participantes, tarefas concluídas sem ajuda, falhas por plataforma e mediana de facilidade; sem telemetria oculta. Resultados de amostra pequena são exploratórios, não representativos.
