# LUMEN Ótica — site de e-commerce (demo)

Site estático (HTML + CSS + JS puro, sem build/dependências) para uma ótica fictícia.
Funciona abrindo `index.html` direto no navegador **ou** publicado pelo GitHub Pages.

## Estrutura

```
otica-lumen/
├── index.html   → estrutura e conteúdo do site
├── style.css    → design tokens, layout e responsividade
├── script.js    → lente interativa, carrinho, catálogo, animações
└── README.md
```

## Como publicar no GitHub Pages

1. Crie um repositório no GitHub (ex.: `otica-lumen`) e envie estes arquivos para a raiz dele.
2. No repositório, vá em **Settings → Pages**.
3. Em **Source**, selecione a branch `main` e a pasta `/root`, depois clique em **Save**.
4. Aguarde alguns instantes — o GitHub mostrará a URL pública (algo como
   `https://seu-usuario.github.io/otica-lumen/`).

Nenhuma configuração adicional é necessária: não há build step, dependências de
`npm`, nem chamadas a servidor. As fontes vêm do Google Fonts via CDN e todos os
ícones/ilustrações são SVG inline.

## Rodando localmente

Basta abrir `index.html` no navegador. Se preferir um servidor local (para testar
como ficaria em produção):

```bash
npx serve .
# ou
python3 -m http.server
```

## Notas

- Marca, produtos e depoimentos são fictícios, criados para fins de demonstração.
- O carrinho e o formulário de newsletter são simulações no front-end (sem backend).
- O elemento de assinatura é a **lente interativa** no topo: arraste o círculo
  para "focar" a imagem, uma referência direta à correção de visão.
