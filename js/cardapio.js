/* Caseirinho Restaurante · dados do site
   É aqui que se atualiza preço, prato, aviso e bairro.
   Fonte: posts do Instagram @caseirinho.restaurantepb (30/11 e 22/12/2026; quentinha: 27/05/2026).

   Foto: salve em img/cardapio/ e preencha  img: 'nome-do-arquivo.jpg'  no item. Sem img, o card aparece só com texto.
   Grupos: tipo 'um' = escolhe uma opção · tipo 'varios' = escolhe várias. Opção: ['Nome', acréscimo em reais] */
(function () {
  var MOUSSE = { nome: 'Sabor da mousse', tipo: 'um', obrigatorio: true, opcoes: [['Morango', 0], ['Limão', 0], ['Maracujá', 0]] };

  window.CASEIRINHO = {
    whatsapp: '5583982245151',

    // Mostra o primeiro aviso cuja data final (inclusive) ainda não passou.
    avisos: [
      { ate: '2026-12-23', texto: 'Pedidos para o Natal até hoje, 23/12', de: '2026-12-23' },
      { ate: '2026-12-31', texto: 'Aceitando encomendas para o fim do ano', de: '2026-12-24' }
    ],
    avisoPadrao: 'Aceitando encomendas pelo WhatsApp',

    entregaGratis: ['Jardim Planalto'], // demais bairros: taxa a combinar
    pagamentos: [['pix', 'Pix', 'A chave vem na confirmação'], ['credito', 'Cartão de crédito', '']],

    categorias: [
      ['combos', 'Combos'],
      ['principais', 'Pratos principais'],
      ['acompanhamentos', 'Acompanhamentos'],
      ['sobremesas', 'Sobremesas'],
      ['quentinhas', 'Quentinhas']
    ],

    itens: [
      { id: 'combo-salpicao', img: 'salpicao.jpg', cat: 'combos', nome: 'Combo Salpicão', preco: 260, porcao: '3 itens', desc: 'Salpicão (1 kg), arroz de forno (1 kg) e mousse.', grupos: [MOUSSE] },
      { id: 'combo-camarao', img: 'strogonoff-camarao.jpg', cat: 'combos', nome: 'Combo Camarão', preco: 300, porcao: '3 itens', desc: 'Strogonoff de camarão, salada tropical e mousse.', grupos: [MOUSSE] },
      { id: 'combo-fricasse', img: 'fricasse.jpg', cat: 'combos', nome: 'Combo Fricassê', preco: 325, porcao: '3 itens', desc: 'Fricassê, escondidinho de frango e bombom de travessa.' },

      { id: 'salpicao', img: 'salpicao.jpg', cat: 'principais', nome: 'Salpicão', preco: 130, porcao: '1 kg · serve 8', desc: 'O clássico do Natal: frango com legumes e frutas, bem cremoso.' },
      { id: 'strogonoff-camarao', img: 'strogonoff-camarao.jpg', cat: 'principais', nome: 'Strogonoff de camarão', preco: 180, porcao: '1 kg · serve 8', desc: 'Camarões selecionados em molho cremoso e bem temperado.' },
      { id: 'strogonoff-frango', cat: 'principais', nome: 'Strogonoff de frango', preco: 110, porcao: '1 kg · serve 8', desc: 'A versão com frango do nosso strogonoff cremoso.' },
      { id: 'fricasse', img: 'fricasse.jpg', cat: 'principais', nome: 'Fricassê', preco: 130, porcao: '1 kg · serve 8', desc: 'Frango bem cremoso, com molho à base de milho e camadas de queijo.' },
      { id: 'lagarto', img: 'lagarto.jpg', cat: 'principais', nome: 'Lagarto de panela', preco: 150, porcao: '1 kg · serve 8', desc: 'Lagarto em fatias, com o molho da panela.' },
      { id: 'lasanha', cat: 'principais', nome: 'Lasanha', preco: 130, porcao: '1 kg · serve 8', desc: 'De frango ou de carne, você escolhe.', grupos: [{ nome: 'Recheio', tipo: 'um', obrigatorio: true, opcoes: [['Frango', 0], ['Carne', 0]] }] },
      { id: 'risoto-camarao', img: 'risoto-camarao.jpg', cat: 'principais', nome: 'Risoto de camarão', preco: 180, porcao: '1 kg · serve 8', desc: 'Para quem quer camarão no prato principal.' },
      { id: 'risoto-frango', cat: 'principais', nome: 'Risoto de frango', preco: 130, porcao: '1 kg · serve 8', desc: 'O nosso risoto na versão com frango.' },
      { id: 'parmegiana', cat: 'principais', nome: 'Frango à parmegiana', preco: 100, porcao: 'Travessa', desc: 'Frango com molho e queijo, em travessa para a família.' },
      { id: 'torta-frango', cat: 'principais', nome: 'Torta de frango', preco: 80, porcao: '1 kg · serve 8', desc: 'Torta salgada com recheio de frango.' },

      { id: 'pao-gelado', img: 'pao-gelado.jpg', cat: 'acompanhamentos', nome: 'Pão gelado', preco: 125, porcao: '1 kg · serve 8', desc: 'Camadas macias de pão com recheio de frango cremoso e temperado.' },
      { id: 'escondidinho', cat: 'acompanhamentos', nome: 'Escondidinho de frango', preco: 95, porcao: '1 kg · serve 8', desc: 'Travessa de escondidinho com frango.' },
      { id: 'arroz-forno', img: 'arroz-forno.jpg', cat: 'acompanhamentos', nome: 'Arroz de forno', preco: 75, porcao: '1 kg · serve 8', desc: 'Vai bem com os pratos cremosos de carne, frango ou camarão.' },
      { id: 'arroz-grega', img: 'arroz-grega.jpg', cat: 'acompanhamentos', nome: 'Arroz à grega', preco: 65, porcao: '1 kg · serve 8', desc: 'Arroz colorido, com legumes. Combina com os pratos principais.' },
      { id: 'salada-tropical', cat: 'acompanhamentos', nome: 'Salada tropical', preco: 75, porcao: '1 kg · serve 8', desc: 'Salada para acompanhar os pratos principais.' },
      { id: 'salada-rose', cat: 'acompanhamentos', nome: 'Salada ao molho rosé', preco: 60, porcao: '700 g', desc: 'Salada servida com molho rosé.' },
      { id: 'farofa-bacon', img: 'farofa-bacon.jpg', cat: 'acompanhamentos', nome: 'Farofa de bacon', preco: 45, porcao: '500 g', desc: 'Acompanhamento para dar mais sabor à mesa.' },
      { id: 'farofa-cream', cat: 'acompanhamentos', nome: 'Farofa de cream cracker', preco: 30, porcao: '500 g', desc: 'Farofa feita com biscoito cream cracker.' },

      { id: 'mousse', img: 'mousse.jpg', cat: 'sobremesas', nome: 'Mousse', preco: 70, porcao: '1 kg · serve 8', desc: 'Morango, limão ou maracujá.', grupos: [MOUSSE] },
      { id: 'mousse-chocolate', cat: 'sobremesas', nome: 'Mousse de chocolate', preco: 75, porcao: '1 kg · serve 8', desc: 'Mousse de chocolate para a mesa toda.' },
      { id: 'mousse-trufado', img: 'mousse-trufado.jpg', cat: 'sobremesas', nome: 'Mousse trufado', preco: 110, porcao: '1 kg · serve 8', desc: 'Mousse de fruta com cacau: o de maracujá é o da foto.', grupos: [MOUSSE] },
      { id: 'bombom', cat: 'sobremesas', nome: 'Bombom de travessa', preco: 120, porcao: '1 kg · serve 8', desc: 'O bombom em versão de travessa, para dividir.' },
      { id: 'rabanada', img: 'rabanada.jpg', cat: 'sobremesas', nome: 'Rabanada', preco: 40, porcao: '10 unidades', desc: 'Uma sobremesa leve para fechar o jantar.' },

      { id: 'quentinha-parmegiana', img: 'parmegiana.jpg', cat: 'quentinhas', nome: 'Quentinha de frango à parmegiana', preco: 20, porcao: 'Individual', desc: 'Frango com molho e queijo, batata frita e arroz soltinho.', grupos: [{ nome: 'Tamanho', tipo: 'um', obrigatorio: true, opcoes: [['Porção pequena', 0], ['Porção grande', 5]] }] }
    ]
  };
  window.CASEIRINHO.itens.forEach(function (i) { i.grupos = i.grupos || []; });
})();
