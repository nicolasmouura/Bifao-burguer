/* ==========================================================================
   CARDÁPIO DO BIFÃO BURGUER
   Este é o único arquivo que precisa ser editado no dia a dia:
   preços, itens, adicionais, horário, taxa de entrega e WhatsApp ficam todos aqui.
   - preco: use ponto como separador decimal (31.90)
   - foto (na categoria): imagem da pasta assets/ que aparece no topo da categoria
   - opcoes: opcional, lista de escolhas obrigatórias (ex.: sabor do refri)
   - adicionais (na categoria): nome de uma lista de window.ADICIONAIS
   ========================================================================== */

window.LOJA = {
  nome: 'Bifão Burguer',

  /* MODO TESTE ------------------------------------------------------------
     Enquanto teste = true, TODOS os botões de WhatsApp (pedidos e contato)
     vão para o número de teste, e o site mostra um aviso discreto.
     Para publicar de verdade: teste = false. */
  teste: true,
  whatsappTeste: '5521971946195',
  whatsappTesteTexto: '(21) 97194-6195',
  whatsapp: '5521998108005',             // número real da loja: só números, com 55 + DDD
  whatsappTexto: '(21) 99810-8005',

  instagram: 'https://www.instagram.com/bifao_burguer/',
  instagramUser: '@bifao_burguer',
  endereco: 'Av. dos Operários, 658',
  bairro: 'Centro, Paracambi/RJ',
  referencia: 'perto da Praça da Fábrica',
  mapa: 'https://www.google.com/maps/search/?api=1&query=Av.%20dos%20Oper%C3%A1rios%2C%20658%20-%20Centro%2C%20Paracambi%20-%20RJ',
  taxaEntrega: 5.00,
  dias: [3, 4, 5, 6, 0],                 // 0 = domingo, 1 = segunda ... 6 = sábado
  abre: '19:00',
  fecha: '23:30'
};

/* ADICIONAIS ----------------------------------------------------------------
   ATENÇÃO: PREÇOS DE EXEMPLO. Confirmar os itens e valores com o Bifão
   antes de publicar. */
window.ADICIONAIS = {
  burger: [
    { id: 'add-bacon', nome: 'Bacon extra', preco: 5.00 },
    { id: 'add-cheddar', nome: 'Cheddar extra', preco: 4.00 },
    { id: 'add-coalho', nome: 'Queijo coalho extra', preco: 5.00 },
    { id: 'add-cebola', nome: 'Cebola caramelizada', preco: 5.00 },
    { id: 'add-ovo', nome: 'Ovo', preco: 3.00 },
    { id: 'add-carne', nome: 'Carne extra (180 g)', preco: 12.00 },
    { id: 'add-picles', nome: 'Picles', preco: 3.00 },
    { id: 'add-alface', nome: 'Alface', preco: 2.00 },
    { id: 'add-tomate', nome: 'Tomate', preco: 2.00 }
  ],
  baguete: [
    { id: 'bg-mussarela', nome: 'Mussarela extra', preco: 5.00 },
    { id: 'bg-gorgonzola', nome: 'Gorgonzola', preco: 6.00 },
    { id: 'bg-cheddar', nome: 'Cheddar', preco: 4.00 },
    { id: 'bg-catupiry', nome: 'Catupiry', preco: 5.00 },
    { id: 'bg-bacon', nome: 'Bacon', preco: 5.00 },
    { id: 'bg-alho', nome: 'Creme de alho extra', preco: 3.00 }
  ]
};

window.CARDAPIO = [
  {
    id: 'burgers', nome: 'Burgers', nota: 'Carne de 180 g · a partir de R$ 26,00', adicionais: 'burger',
    foto: 'assets/burger-cebola.webp', alt: 'Burger com cheddar, bacon e cebola caramelizada sobre tábua de madeira',
    itens: [
      { id: 'bifao-1', nome: 'Bifão I', preco: 31.90, desc: 'Pão brioche, carne 180 g, queijo coalho, bacon em fatias e molho especial.' },
      { id: 'bifao-2', nome: 'Bifão II', preco: 31.90, desc: 'Pão brioche, carne 180 g, queijo cheddar, bacon em fatias, alface, tomate e molho especial.' },
      { id: 'bifao-3', nome: 'Bifão III', preco: 31.90, desc: 'Pão brioche, carne 180 g, queijo prato, ovo, bacon em fatias, alface, tomate e molho especial.' },
      { id: 'bifao-4', nome: 'Bifão IV', preco: 31.90, desc: 'Pão brioche, carne 180 g, queijo cheddar, bacon em fatias e molho especial.' },
      { id: 'bifao-5', nome: 'Bifão V', preco: 31.90, desc: 'Pão australiano, carne 180 g, queijo cheddar, bacon em fatias, cebola caramelizada e molho especial.' },
      { id: 'bifao-6', nome: 'Bifão VI', preco: 31.90, desc: 'Pão australiano, carne 180 g, queijo cheddar, bacon em fatias, alface, tomate e molho especial.' },
      { id: 'bifaozinho', nome: 'Bifãozinho', preco: 26.00, desc: 'Pão brioche, carne, cheddar e molho especial.' }
    ]
  },
  {
    id: 'especiais', nome: 'Especiais', nota: 'Pra quem chegou com fome de verdade', adicionais: 'burger',
    foto: 'assets/especiais.webp', alt: 'Burger duplo no pão australiano com duas carnes, cheddar e bacon',
    itens: [
      { id: 'bifao-7', nome: 'Bifão VII', preco: 43.90, tag: 'Duplo', desc: 'Pão australiano, duas carnes de 180 g, duplo queijo cheddar, duplo bacon e molho especial.' },
      { id: 'gorgonzola', nome: 'Bifão Gorgonzola', preco: 37.90, desc: 'Pão australiano, carne 180 g, gorgonzola cremoso e bacon em fatias.' },
      { id: 'crispy', nome: 'Bifão Crispy', preco: 37.90, desc: 'Pão brioche, carne 180 g, cheddar cremoso e crispy de bacon.' },
      { id: 'picles', nome: 'Bifão Picles', preco: 37.90, desc: 'Pão brioche, carne 180 g, queijo cheddar, bacon em fatias, alface, tomate, picles e molho especial.' }
    ]
  },
  {
    id: 'agridoce', nome: 'Agridoce', nota: 'Doce e salgado na mesma mordida', adicionais: 'burger',
    foto: 'assets/agridoce.webp', alt: 'Burger Frutas Vermelhas com queijo coalho, bacon e geleia de frutas vermelhas',
    itens: [
      { id: 'frutas-vermelhas', nome: 'Frutas Vermelhas', preco: 37.90, desc: 'Pão brioche, carne 180 g, queijo coalho, bacon em fatias e geleia de frutas vermelhas.' },
      { id: 'cebola-caramelizada', nome: 'Cebola Caramelizada', preco: 37.90, tag: 'Da casa', desc: 'Pão brioche, carne 180 g, queijo coalho, bacon em fatias e a nossa famosa cebola caramelizada.' },
      { id: 'chutney-manga', nome: 'Chutney de Manga', preco: 37.90, desc: 'Pão brioche, carne 180 g, queijo coalho, bacon em fatias e chutney de manga.' },
      { id: 'laranja-gengibre', nome: 'Laranja e Gengibre', preco: 37.90, desc: 'Pão brioche, carne 180 g, queijo coalho, bacon em fatias e geleia de laranja com gengibre.' },
      { id: 'pulled', nome: 'Bifão Pulled (suíno)', preco: 43.90, desc: 'Pão italiano com provolone, pernil desfiado ao molho barbecue, mussarela maçaricada, abacaxi em calda caramelado e alface americana.' }
    ]
  },
  {
    id: 'baguetes', nome: 'Baguetes', prefixo: 'Baguete ', adicionais: 'baguete', nota: 'Baguete de parmesão com creme de alho',
    foto: 'assets/baguete.webp', alt: 'Baguete de parmesão recheada com carne e mussarela maçaricada',
    itens: [
      { id: 'contra-file', nome: 'Contra Filé', preco: 37.90, desc: 'Baguete de parmesão com creme de alho, contra filé e mussarela maçaricada.' },
      { id: 'linguica', nome: 'Linguiça', preco: 32.90, desc: 'Baguete de parmesão com creme de alho, linguiça e mussarela maçaricada.' },
      { id: 'coracao', nome: 'Coração de Galinha', preco: 32.90, desc: 'Baguete de parmesão com creme de alho, coração e mussarela maçaricada.' },
      { id: 'pernil-1', nome: 'Pernil I', preco: 32.90, desc: 'Baguete de parmesão com creme de alho, pernil desfiado e mussarela maçaricada.' },
      { id: 'pernil-2', nome: 'Pernil II', preco: 37.90, desc: 'Baguete de parmesão com creme de alho, pernil desfiado e gorgonzola cremoso.' }
    ]
  },
  {
    id: 'pizzas', nome: 'Pizzas', pizza: true, nota: '35 cm · escolha até 2 sabores · R$ 49,90',
    foto: 'assets/pizza-pepperoni.webp', alt: 'Pizza de pepperoni inteira na caixa',
    itens: [
      { id: 'pz-mussarela', nome: 'Mussarela', preco: 49.90, desc: 'Molho de tomate, mussarela e orégano.' },
      { id: 'pz-margherita', nome: 'Margherita', preco: 49.90, desc: 'Molho de tomate, mussarela e manjericão fresco.' },
      { id: 'pz-calabresa', nome: 'Calabresa', preco: 49.90, desc: 'Molho de tomate, mussarela e calabresa.' },
      { id: 'pz-portuguesa', nome: 'Portuguesa', preco: 49.90, desc: 'Molho de tomate, mussarela, presunto, ovos, cebola, pimentão, azeitonas, milho e ervilha.' },
      { id: 'pz-bacon-ovos', nome: 'Bacon c/ Ovos', preco: 49.90, desc: 'Molho de tomate, mussarela, bacon em fatias e ovos.' },
      { id: 'pz-frango', nome: 'Frango c/ Catupiry', preco: 49.90, desc: 'Molho de tomate, mussarela, frango desfiado e catupiry cremoso.' },
      { id: 'pz-pepperoni', nome: 'Pepperoni', preco: 49.90, desc: 'Molho de tomate, mussarela e pepperoni.' },
      { id: 'pz-alho', nome: 'Alho', preco: 49.90, desc: 'Molho de tomate, mussarela e alho torrado.' },
      { id: 'pz-tres-queijos', nome: 'Três Queijos', preco: 49.90, desc: 'Molho de tomate, mussarela, provolone, gorgonzola e parmesão.' },
      { id: 'pz-banana', nome: 'Banana com Canela', preco: 49.90, tag: 'Doce', desc: 'Creme de leite, queijo mussarela, banana em rodelas e canela.' }
    ]
  },
  {
    id: 'porcoes', nome: 'Porções', nota: '300 g de batata frita',
    foto: 'assets/porcoes.webp', alt: 'Batata frita com cheddar e bacon ao lado de burgers',
    itens: [
      { id: 'batata-simples', nome: 'Batata frita simples', preco: 16.00, desc: '300 g de batata frita.' },
      { id: 'batata-cheddar', nome: 'Batata cheddar e bacon', preco: 28.00, desc: '300 g de batata frita, cheddar cremoso e bacon em cubos.' },
      { id: 'batata-contra', nome: 'Batata com contra filé', preco: 32.00, desc: '300 g de batata frita, contra filé e alho torrado.' }
    ]
  },
  {
    id: 'bebidas', nome: 'Bebidas', nota: 'Não vendemos bebidas alcoólicas',
    foto: 'assets/bebidas.webp', alt: 'Lata de Coca-Cola gelada e copo de refrigerante com gelo',
    itens: [
      { id: 'refri-lata', nome: 'Refrigerante lata', preco: 8.00, desc: 'Coca-Cola, Guaraná Antarctica, Fanta Uva ou Fanta Laranja.',
        opcoes: { titulo: 'Qual sabor?', lista: ['Coca-Cola', 'Guaraná Antarctica', 'Fanta Uva', 'Fanta Laranja'] } },
      { id: 'schweppes', nome: 'Schweppes Citrus', preco: 9.00, desc: '' },
      { id: 'del-valle', nome: 'Del Valle', preco: 9.00, desc: 'Consulte os sabores na confirmação do pedido.' },
      { id: 'h2o', nome: 'H2O Limoneto', preco: 9.00, desc: '' },
      { id: 'ice-tea', nome: 'Ice Tea', preco: 9.00, desc: 'Limão ou pêssego.',
        opcoes: { titulo: 'Qual sabor?', lista: ['Limão', 'Pêssego'] } },
      { id: 'guaracamp', nome: 'Guaracamp', preco: 4.00, desc: '' },
      { id: 'agua', nome: 'Água sem gás', preco: 4.00, desc: '' },
      { id: 'agua-gas', nome: 'Água com gás', preco: 5.00, desc: '' }
    ]
  }
];
