# Primeiro teste do proprietário — Yirmire Docs 3.0

## Acesso
Baixe o artefato yirmire-docs-beta da execução de CI selecionada, conferindo SHA e resultados. Descompacte o ZIP. Em um computador com Python 3, abra o terminal na pasta extraída que contém index.html e execute:

```sh
python3 -m http.server 8080 --bind 127.0.0.1
```

Abra http://127.0.0.1:8080/docs/ no navegador desse computador. O editor fica em http://127.0.0.1:8080/. Não abra o HTML via file://. O servidor local é apenas para o computador; não exponha à internet. Para celular e instalação da PWA, use hospedagem HTTPS de testes isolada, preferencialmente com acesso restrito. Não substitua a origem de produção.

## Teste inicial (somente arquivos fictícios)
- Abrir a central, procurar ferramentas, conferir navegação.
- Criar recibo fictício e baixar PDF.
- Abrir PDF fictício no editor, inserir assinatura fictícia, conferir prévia e exportar.
- Digitalizar uma imagem fictícia, reconhecer texto, conferir resultado.
- Testar cofre com senha exclusiva de teste; nunca enviar a senha.
- Testar Privacy com texto fictício; conferir pixels e exportação.
- Limpar rascunhos, perfil e modelos ao terminar.
- Em HTTPS no celular, instalar PWA, preparar OCR online, ativar modo avião, encerrar/reabrir e repetir OCR e geração de PDF.

## Registro
Anotar SHA, aparelho, navegador, passos, resultado e gravidade. Não anexar dados pessoais. Não declarar Safari offline validado até teste físico. Não publicar enquanto os portões obrigatórios e revisão jurídica estiverem pendentes.
