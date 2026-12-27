/* =====================================================================
   CONTEÚDO DO SITE. Tudo o que você troca fica aqui.

   Como funciona:
   - Texto entre aspas pode mudar à vontade.
   - Imagem: coloque o arquivo na pasta img/ e escreva o caminho,
     por exemplo  img: 'img/post-zeuszast.jpg'
   - Onde está escrito  null  ainda falta alguma coisa. O site mostra
     um espaço reservado dizendo o que entra ali.
   - Para colocar mais um item numa lista, copie um bloco { ... },
     cole embaixo e troque os dados.
   ===================================================================== */
window.SITE = {

  /* true  = mostra os espaços reservados (bom enquanto você preenche)
     false = esconde tudo o que ainda está vazio (use quando o site for ao ar) */
  mostrarEspacos: false,

  /* 'todas' = azul, lilás, coral e lima
     'azul'  = só tons de azul */
  cores: 'todas',

  nome: 'Levi',
  dominio: 'levi.com.br',              // aparece na barra da janela
  cidade: 'Fortaleza, CE',
  agenda: 'Agenda aberta · {mes}',     // {mes} vira o mês atual sozinho

  /* ---------- Contato: falta preencher ---------- */
  contato: {
    whatsapp: null,                    // só números: '55' + DDD + número
    mensagem: 'Oi, Levi! Vi seu portfólio e quero conversar sobre a minha marca.',
    email: null,
    instagram: null,                   // endereço completo, com https://
    behance: null                      // endereço completo do seu perfil
  },

  /* ---------- Capa ----------
     versao: 'cartaz' = os cartazes que se trocam · 'vidro' = o pôster de vidro que quebra

     Cada cartaz:
       foto       imagem já recortada, com fundo transparente. Manda qualquer foto que eu recorto
       medida     largura e altura do arquivo
       rosto      onde está o rosto na foto, em %: [centro na horizontal, centro na vertical, largura da cabeça]
       cor        fundo: 'lilas', 'coral', 'azul', 'lima', 'papel' ou 'noite'
       forma      elemento gigante atrás: 'estrela', 'flor', 'sorriso', 'olho', 'coracao', 'broto', 'laco', 'balao'
       rabisco    'coroa', 'fone', 'oculos', 'ideia', 'raios' ou nada
       nota       a frase escrita à mão do lado
       copias     true = mais duas cópias da foto, uma de cada lado
       firme      true = o elemento atrás não gira
       giro e inclina  graus de rotação do nome e da foto
     A ordem da lista é a ordem de aparecer. Pode ter quantos quiser. */
  hero: {
    versao: 'cartaz',
    tempo: 5200,                        // milésimos de segundo em cada cartaz
    cartazes: [
      { foto: 'img/levi.webp', medida: [824, 1500], rosto: [47.9, 12.3, 33.4], cor: 'lilas', forma: 'estrela', rabisco: 'coroa', corRabisco: 'lima', nota: 'a coroa é desenhada, o resto é real', giro: -4 },
      { foto: 'img/levi-reticula.webp', medida: [1300, 1594], rosto: [41.6, 20.6, 37.5], cor: 'coral', forma: 'flor', rabisco: 'oculos', corRabisco: 'az', nota: 'direto da gráfica', giro: 3 },
      { foto: 'img/levi-figurinha.webp', medida: [874, 1550], rosto: [48.1, 13.5, 31.5], copias: true, inclina: -5, cor: 'azul', forma: 'coracao', firme: true, rabisco: 'raios', corRabisco: 'lima', nota: 'figurinha repetida', giro: -3 },
      { foto: 'img/levi.webp', medida: [824, 1500], rosto: [47.9, 12.3, 33.4], cor: 'noite', forma: 'olho', firme: true, rabisco: 'fone', corRabisco: 'coral', nota: 'ouvindo o seu briefing', giro: 2 }
    ],
    eyebrow: 'Design gráfico · UI/UX · Identidade visual',
    titulo: 'Marcas impossíveis de ignorar. Do logo ao feed.',
    sub: 'Crio identidades visuais e criativos para marcas que querem ser lembradas, não só vistas.',
    porTras: 'Uma marca inteira esperando por você.',
    artes: ['ecobloom-embalagem', 'usetise-foil', 'mxt-headset', 'zeuszast-cartao']   // as 4 que aparecem atrás do vidro
  },

  /* palavras com * ficam azuis */
  manifesto: 'Não é só um logo. É a sua *marca *inteira, do primeiro traço ao último post. Com *personalidade pra ninguém rolar o feed sem ver.',
  letreiro1: ['Identidade visual', 'Criativos', 'Lettering', 'UI/UX', 'Do logo ao feed'],
  letreiro2: ['Marcas com personalidade', 'Feito à mão', 'Sem cara de template'],

  /* ---------- Projetos ----------
     destaque: aparece grande na página inicial.
     problema, rabisco, fora: as três partes que só você pode contar.
       problema = texto · rabisco = imagem do rascunho · fora = imagem de um caminho que não foi escolhido */
  projetos: [
    {
      id: 'zeuszast', nome: 'ZeusZast', tipo: 'Marca de roupas streetwear', ano: '2024', destaque: true,
      fundo: '#171717', texto: '#F2F2EE',
      capa: 'zeuszast-sacolas', abre: 'zeuszast-camisa', logo: 'zeuszast-logo',
      sobre: 'Marca de streetwear nascida da paixão pela moda urbana e pelo espírito das ruas, com peças que combinam estilo, atitude e conforto.',
      decisao: 'A escala de cinzas reflete o estilo urbano e minimalista do streetwear.',
      problema: null, rabisco: null, fora: null,
      paleta: ['#282828', '#3A3A3A', '#EFEFEF'],
      fotos: ['zeuszast-sacolas', 'zeuszast-logo', 'zeuszast-jaqueta', 'zeuszast-cartao', 'zeuszast-street'],
      link: 'https://www.behance.net/gallery/215864683/ZeusZast-Identidade-Visual'
    },
    {
      id: 'ecobloom', nome: 'EcoBloom', tipo: 'Jardins sustentáveis', ano: '2024', destaque: true,
      fundo: '#112921', texto: '#F3EFE4',
      capa: 'ecobloom-embalagem', abre: 'ecobloom-terra', logo: 'ecobloom-simbolo',
      sobre: 'Torna a jardinagem acessível, mesmo em pequenos espaços, com kits práticos e sustentáveis. Onde suas ideias ganham raízes.',
      decisao: 'O logo transmite força e estabilidade com traços retos e grossos. No centro, um cubo simboliza os princípios sólidos da marca.',
      problema: null, rabisco: null, fora: null,
      paleta: ['#CBB99E', '#160D01', '#5EBC3B', '#112921'],
      fotos: ['ecobloom-embalagem', 'ecobloom-simbolo', 'ecobloom-paleta', 'ecobloom-tipografia'],
      link: 'https://www.behance.net/gallery/214262263/Apresentacao-e-identide-visual-EcoBloom'
    },
    {
      id: 'usetise', nome: 'UseTise', tipo: 'Marca de moda', ano: '2024', destaque: true,
      fundo: '#ED43AD', texto: '#16060F',
      capa: 'usetise-foil', abre: 'usetise-foto', logo: 'usetise-logo',
      sobre: 'Expressão do espírito nordestino, vibrante e acolhedor. O nome une Use e Tise.',
      decisao: 'O rebranding reforça a UseTise como uma marca forte, minimalista e com presença marcante.',
      problema: null, rabisco: null, fora: null, paleta: null,
      fotos: ['usetise-foil', 'usetise-use', 'usetise-cartoes', 'usetise-logo'],
      link: 'https://www.behance.net/gallery/214123493/UseTise-Logo-Visual-Identity'
    },
    {
      id: 'melina-rio', nome: 'Melina Rio', tipo: 'Moda íntima', ano: '2024',
      fundo: '#3B0C16', texto: '#F6E9E4',
      capa: 'melina-caixa', abre: 'melina-caixa', logo: 'melina-cartao',
      sobre: 'Lingeries sofisticadas e ousadas, nascidas no coração do Nordeste, que celebram e valorizam todos os corpos.',
      decisao: 'Estilo, conforto e delicadeza.',
      problema: null, rabisco: null, fora: null, paleta: null,
      fotos: ['melina-cartao'],
      link: 'https://www.behance.net/gallery/214058993/Melina-Rio-Moda-intima-Logo'
    },
    {
      id: 'mxt-games', nome: 'MXT Games', tipo: 'Loja de eletrônicos para jogos', ano: null,
      fundo: '#0B0B0D', texto: '#EDEDED',
      capa: 'mxt-headset', abre: 'mxt-plastico', logo: 'mxt-plastico',
      sobre: 'Loja de artefatos eletrônicos para jogos, em Fortaleza.',
      decisao: null,
      problema: null, rabisco: null, fora: null, paleta: null,
      fotos: ['mxt-headset', 'mxt-maxter'],
      link: 'https://www.behance.net/gallery/214056467/Logo-MXT-Games'
    },
    { id: 'dela', nome: 'Dela', espaco: true }      // reservado: falta o material
  ],

  /* ---------- Portfólio ----------
     tipo: um ou mais filtros (Marcas, Posts, Lettering, Telas).
     formato: só para os espaços vazios, largura/altura. */
  artes: [
    { img: 'usetise-foto', nome: 'UseTise, campanha', projeto: 'usetise', tipo: ['Marcas'] },
    { img: 'zeuszast-sacolas', nome: 'ZeusZast, sacolas', projeto: 'zeuszast', tipo: ['Marcas'] },
    { img: 'ecobloom-embalagem', nome: 'EcoBloom, embalagem', projeto: 'ecobloom', tipo: ['Marcas'] },
    { img: 'mxt-plastico', nome: 'MXT, logo no plástico', projeto: 'mxt-games', tipo: ['Marcas'] },
    { img: 'melina-caixa', nome: 'Melina Rio, caixa', projeto: 'melina-rio', tipo: ['Marcas'] },
    { img: 'zeuszast-cartao', nome: 'ZeusZast, cartão', projeto: 'zeuszast', tipo: ['Marcas', 'Lettering'] },
    { img: 'usetise-use', nome: 'UseTise, desenho de letra', projeto: 'usetise', tipo: ['Marcas', 'Lettering'] },
    { img: 'ecobloom-simbolo', nome: 'EcoBloom, símbolo', projeto: 'ecobloom', tipo: ['Marcas'] },
    { img: 'zeuszast-camisa', nome: 'ZeusZast, camiseta', projeto: 'zeuszast', tipo: ['Marcas'] },
    { img: 'mxt-headset', nome: 'MXT, headset', projeto: 'mxt-games', tipo: ['Marcas'] },
    { img: 'ecobloom-terra', nome: 'EcoBloom, nas mãos', projeto: 'ecobloom', tipo: ['Marcas'] },
    { img: 'usetise-foil', nome: 'UseTise, hot stamping', projeto: 'usetise', tipo: ['Marcas'] },
    { img: 'melina-cartao', nome: 'Melina Rio, logo', projeto: 'melina-rio', tipo: ['Marcas'] },
    { img: 'zeuszast-street', nome: 'ZeusZast, The Power of Street', projeto: 'zeuszast', tipo: ['Marcas', 'Lettering'] },
    { img: null, nome: 'Post de lançamento', tipo: ['Posts'], formato: 4 / 5 },
    { img: null, nome: 'Carrossel', tipo: ['Posts'], formato: 4 / 5 },
    { img: null, nome: 'Anúncio', tipo: ['Posts'], formato: 4 / 5 },
    { img: null, nome: 'Post de produto', tipo: ['Posts'], formato: 4 / 5 },
    { img: null, nome: 'Lettering feito à mão', tipo: ['Lettering'], formato: 3 / 2 },
    { img: null, nome: 'Tela de site', tipo: ['Telas'], formato: 16 / 10 },
    { img: null, nome: 'Tela de aplicativo', tipo: ['Telas'], formato: 4 / 5 }
  ],

  /* ---------- Ilustrações: o caderno ----------
     estudo = o rascunho (página da esquerda) · final = o desenho pronto (página da direita).
     Vertical funciona melhor, por volta de 1600 x 2000. */
  ilustracoes: [
    { nome: 'Ilustração 1', estudo: null, final: null },
    { nome: 'Ilustração 2', estudo: null, final: null },
    { nome: 'Ilustração 3', estudo: null, final: null },
    { nome: 'Ilustração 4', estudo: null, final: null },
    { nome: 'Ilustração 5', estudo: null, final: null },
    { nome: 'Ilustração 6', estudo: null, final: null }
  ],

  /* ---------- Do rabisco à marca ----------
     antes e depois com a mesma proporção (16:8). O primeiro é a sua própria marca. */
  antesDepois: [
    { nome: 'Levi', antes: 'levi-contorno', depois: 'levi-azul' },
    { nome: 'ZeusZast', antes: null, depois: 'zeuszast-cartao' },
    { nome: 'EcoBloom', antes: null, depois: 'ecobloom-terra' },
    { nome: 'UseTise', antes: null, depois: 'usetise-foil' },
    { nome: 'Melina Rio', antes: null, depois: 'melina-cartao' },
    { nome: 'MXT Games', antes: null, depois: 'mxt-plastico' }
  ],

  /* ---------- Logos em vetor (pasta Vetores) ---------- */
  logos: [
    { nome: 'Levi, preto', img: 'img/levi-preto.svg', fundo: '#FFFFFF' },
    { nome: 'Levi, branco', img: 'img/levi-branco.svg', fundo: '#004BED' },
    { nome: 'ZeusZast', img: null },
    { nome: 'EcoBloom', img: null },
    { nome: 'UseTise', img: null },
    { nome: 'Melina Rio', img: null },
    { nome: 'MXT Games', img: null },
    { nome: 'Dela', img: null }
  ],

  /* ---------- Prova ---------- */
  marcasAtendidas: 30,
  marcas: ['ZeusZast', 'EcoBloom', 'UseTise', 'Melina Rio', 'MXT Games'],
  /* modelo: { texto: 'O que o cliente disse.', nome: 'Nome', cargo: 'Fundadora', empresa: 'Marca', foto: 'img/cliente.jpg' } */
  depoimentos: [],

  /* ---------- Sobre mim ---------- */
  frase: 'Designer gráfico em Fortaleza (CE), formado em efeitos visuais.',
  sobre: [
    'Oi, eu sou o Levi.',
    'Tenho 20 anos, sou designer gráfico em Fortaleza (CE) e formado em efeitos visuais.',
    'O design começou como hobby e, com o tempo, virou parte da minha vida profissional. Me interessa como tipografia, composição e elementos visuais transmitem ideias e constroem identidades.',
    'Meu processo passa por pesquisa, referências e muita experimentação, sempre atrás de novas formas de resolver problemas visuais.'
  ],
  foraDoExpediente: null,              // o que você faz quando não está desenhando marca
  /* modelo: { cargo: 'Designer', lugar: 'Estúdio', periodo: '2024 até hoje', texto: 'O que você fazia.' } */
  experiencias: [],
  formacao: ['Efeitos visuais'],
  /* modelo: { img: 'img/feed-01.jpg', legenda: 'O que tem na foto', album: 'dia a dia' }
     álbuns: trabalho, dia a dia, bastidores, rolê, inspiração */
  fotos: [],

  /* ---------- Ferramentas ---------- */
  ferramentas: [
    { categoria: 'Design', itens: [
      { nome: 'Adobe Photoshop', uso: 'Tratamento de imagem, mockups e criativos' },
      { nome: 'Adobe Illustrator', uso: 'Logos, lettering e vetores' },
      { nome: 'Figma', uso: 'Interfaces, protótipos e apresentações' }
    ]},
    { categoria: 'Motion e efeitos visuais', itens: [
      { nome: 'Adobe After Effects', uso: 'Animação de logo e motion para redes' },
      { nome: 'Adobe Premiere Pro', uso: 'Edição de vídeo' }
    ]},
    { categoria: 'Inteligência artificial', itens: [
      { nome: 'Claude', uso: 'Pesquisa, textos, organização de projetos e código' },
      { nome: 'ChatGPT', uso: 'Brainstorm e roteiros' },
      { nome: 'Midjourney', uso: 'Referências e exploração visual' },
      { nome: 'Adobe Firefly', uso: 'Ajustes e extensões de imagem' }
    ]}
  ],

  /* ---------- Lixeira e arquivo secreto ---------- */
  lixeiraErros: [
    'Esticar a fonte pra caber no espaço',
    'Logo em JPG pixelado com fundo branco',
    'Papyrus. Em qualquer situação.',
    'Sete fontes diferentes na mesma peça',
    'Texto justificado cheio de buracos',
    'Sombra padrão em tudo, só porque dá',
    'Texto azul em cima de vermelho',
    'Kerning torto que vira outra palavra',
    'Entregar final_final_agora_vai_v7.psd'
  ],
  lixeiraFrases: [
    '"Dá pra deixar o logo maior?"',
    '"Faz rapidinho, é só um logo."',
    '"Tá bom, mas falta um pop."',
    '"Meu sobrinho também mexe no Photoshop."',
    '"Pago em divulgação, vai bombar seu perfil."',
    '"Te mando o logo no Word."',
    '"Tá meio vazio, aumenta tudo."',
    '"Gostei! Mas e se fosse tudo diferente?"'
  ],
  orcamentoSecreto: [
    ['Fazer o logo', 'preço normal'],
    ['Fazer o logo com você olhando', 'preço normal x 2'],
    ['Terminar o logo que o sobrinho começou', 'preço normal x 3'],
    ['Aumentar o logo', 'por conta da casa, eu já esperava'],
    ['"Só um ajustezinho", a partir do 14º', 'um café'],
    ['Usar Papyrus', 'não tem dinheiro que pague']
  ]
};
