# Caseirinho Restaurante

Site do Caseirinho, restaurante de João Pessoa que trabalha só com entrega e encomenda. O cliente monta o pedido e envia pronto pelo WhatsApp. Estrutura baseada no site Tacho.

**Protótipo no ar:** https://l-g99921.github.io/caseirinho-restaurante/

## Como rodar
```bash
node server.js
```
Abra http://localhost:5507.

## Onde mexer
| Arquivo | O que tem |
|---|---|
| `js/cardapio.js` | Preços, pratos, avisos com data, bairros com entrega grátis, pagamentos, WhatsApp |
| `js/app.js` | Cardápio, pedido e mensagem do WhatsApp |
| `css/styles.css` | Cores e layout |
| `index.html` | Textos da página |

Para pôr foto em um prato, salve em `img/cardapio/` e adicione `img: 'arquivo.jpg'` ao item em `js/cardapio.js`.

## De onde vieram os dados
Instagram @caseirinho.restaurantepb, consultado em 23/12/2026, com preços, porções e entrega confirmados pela cliente na mesma data.
- Os preços valem o ano todo.
- Todo prato de 1 kg serve 8 pessoas.
- Entrega grátis só no Jardim Planalto. Nos outros bairros, taxa a combinar.
