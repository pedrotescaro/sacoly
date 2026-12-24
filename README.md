# Sacoly

A sacola de mercado que lembra do mercado por você. Conta o que acabou em casa e ele cuida da lista, do preço e do aviso.

**No ar: [sacoly.vercel.app](https://sacoly.vercel.app)**

![Sacoly, a sacola de mercado mascote, sorrindo ao lado do nome do app](img/capa.png)

## O que dá pra fazer

- Jogar produtos dentro da sacola, com clique ou arrastando com o mouse
- Conversar: "acabou o café e a ração", "churrasco pra 12", "quanto subiu o café?"
- Usar o app dentro do celular da página, ou em tela cheia em `#app`
- Adiantar os dias da despensa e ver o que acaba primeiro
- Trocar o sabor, que muda a paleta do site inteiro
- Entrar na lista beta

Esta é uma versão de teste. Preços, datas e mercado são exemplos, e as respostas da conversa vêm de regras escritas no código, não de um modelo de IA. A lista de compras fica só no navegador de quem usa.

## Como é feito

HTML, CSS e JavaScript puros, sem etapa de build. A única parte com servidor é a lista beta.

| Arquivo | O que faz |
| --- | --- |
| `index.html` | A página |
| `css/site.css`, `css/app.css` | Página e app. A paleta de cada sabor fica no começo de `site.css` |
| `js/produtos.js` | Catálogo, lista de compras e entendimento das frases |
| `js/rosto.js`, `js/sacola.js` | O mascote: rosto, humores e física |
| `js/conversa.js` | As respostas da conversa |
| `js/app.js` | O app dentro do celular |
| `js/rolagem.js` | Movimento ligado à rolagem |
| `js/site.js` | Junta tudo na página |
| `api/beta.mjs` | Guarda os e-mails da lista beta num armazenamento privado |

## Rodar no computador

```sh
npx http-server -p 4173
```

Depois abra `http://localhost:4173`. Assim tudo funciona, menos o envio da lista beta.

Para a lista beta funcionar, o projeto precisa estar na [Vercel](https://vercel.com) com um Blob store privado conectado. A credencial vem da própria Vercel e não fica no código.

## Publicar

Cada envio para a `main` publica o site sozinho na Vercel.

## Créditos

Rolagem suave nos navegadores sem animação por rolagem: [Lenis](https://github.com/darkroomengineering/lenis), licença MIT em `js/lenis.LICENSE.txt`. Fonte: [Gabarito](https://fonts.google.com/specimen/Gabarito).
