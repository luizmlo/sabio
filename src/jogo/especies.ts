import { REGIOES, type Regiao } from './regras.ts';

/** 'inseto' são os miúdos que vêm com as palavras raras: insetos e caranguejos. */
export type Tipo = 'planta' | 'inseto' | 'bicho';

export interface Especie {
  id: string; nome: string; cientifico: string; tipo: Tipo;
  /** sem região: aparece na serra e no litoral */ regiao?: Regiao;
  ordem: string; familia: string; texto: string;
  /** onde está ameaçada: no país ou só na lista catarinense */ ameacada?: 'Brasil' | 'SC';
  /** vive na serra e no litoral, embora no jogo apareça em uma só */ ambas?: boolean;
  /** planta baixa, que fica na frente da cena */ baixa?: boolean;
  voa?: boolean;
}

/** As plantas de cada região seguem a ordem em que a mata se recupera: pioneiras primeiro. */
export const ESPECIES: Especie[] = [
  { id: 'bracatinga', nome: 'Bracatinga', cientifico: 'Mimosa scabrella', tipo: 'planta', regiao: 'serra', ordem: 'Fabales', familia: 'Fabaceae',
    texto: 'Uma das primeiras árvores a voltar depois de uma clareira aberta. Cresce rápido, faz sombra para as mudas que vêm depois e se enche de flores amarelas no inverno.' },
  { id: 'erva-mate', nome: 'Erva-mate', cientifico: 'Ilex paraguariensis', tipo: 'planta', regiao: 'serra', ordem: 'Aquifoliales', familia: 'Aquifoliaceae',
    texto: 'É das folhas dela que se faz o chimarrão. Na natureza, cresce à sombra das araucárias, e os passarinhos espalham suas sementes.' },
  { id: 'goiabeira-serrana', nome: 'Goiabeira-serrana', cientifico: 'Feijoa sellowiana', tipo: 'planta', regiao: 'serra', ordem: 'Myrtales', familia: 'Myrtaceae',
    texto: 'Também chamada de feijoa. Os frutos são perfumados e verdes até quando maduros, e as pétalas das flores são docinhas e dá para comer.' },
  { id: 'xaxim', nome: 'Xaxim', cientifico: 'Dicksonia sellowiana', tipo: 'planta', regiao: 'serra', ordem: 'Cyatheales', familia: 'Dicksoniaceae', ameacada: 'Brasil', baixa: true,
    texto: 'Uma samambaia que vira árvore, bem devagarinho. Foi muito cortada para fazer vasos, e hoje outras plantas usam seu tronco peludo como casa na mata.' },
  { id: 'imbuia', nome: 'Imbuia', cientifico: 'Ocotea porosa', tipo: 'planta', regiao: 'serra', ordem: 'Laurales', familia: 'Lauraceae', ameacada: 'SC',
    texto: 'A árvore símbolo de Santa Catarina. Pode viver séculos e ficar com o tronco enorme, mas foi muito derrubada por causa da madeira.' },
  { id: 'araucaria', nome: 'Araucária', cientifico: 'Araucaria angustifolia', tipo: 'planta', regiao: 'serra', ordem: 'Pinales', familia: 'Araucariaceae', ameacada: 'Brasil',
    texto: 'O pinheiro que desenha a paisagem da serra. Jovem, parece um cone; adulta, abre a copa como uma taça. Seu pinhão alimenta bichos e gente no frio.' },

  { id: 'embauba', nome: 'Embaúba', cientifico: 'Cecropia glaziovii', tipo: 'planta', regiao: 'litoral', ordem: 'Rosales', familia: 'Urticaceae',
    texto: 'Pioneira apressada: aparece logo que o sol bate no chão. O tronco oco serve de casa para formigas, que em troca defendem a árvore.' },
  { id: 'manaca-da-serra', nome: 'Manacá-da-serra', cientifico: 'Pleroma raddianum', tipo: 'planta', regiao: 'litoral', ordem: 'Myrtales', familia: 'Melastomataceae',
    texto: 'As flores abrem brancas, ficam rosa e terminam roxas. Por isso a mesma árvore mostra as três cores de uma vez.' },
  { id: 'guaimbe', nome: 'Guaimbê', cientifico: 'Thaumatophyllum bipinnatifidum', tipo: 'planta', regiao: 'litoral', ordem: 'Alismatales', familia: 'Araceae', baixa: true,
    texto: 'Tem folhas gigantes, todas recortadas, e solta raízes aéreas compridas. Muitos livros ainda usam o nome antigo, Philodendron bipinnatifidum.' },
  { id: 'bromelia', nome: 'Bromélia', cientifico: 'Vriesea incurvata', tipo: 'planta', regiao: 'litoral', ordem: 'Poales', familia: 'Bromeliaceae', baixa: true,
    texto: 'Esta é uma Vriesea, uma das muitas bromélias da mata. Vive apoiada nas árvores sem roubar nada delas. Guarda água da chuva entre as folhas, uma piscininha para muitos bichos pequenos.' },
  { id: 'laelia', nome: 'Laélia', cientifico: 'Cattleya purpurata', tipo: 'planta', regiao: 'litoral', ordem: 'Asparagales', familia: 'Orchidaceae', ameacada: 'Brasil', baixa: true,
    texto: 'A flor símbolo de Santa Catarina desde 1983. Ficou famosa como Laelia purpurata, até os botânicos mudarem a espécie para o gênero Cattleya.' },
  { id: 'palmito-jucara', nome: 'Palmito-juçara', cientifico: 'Euterpe edulis', tipo: 'planta', regiao: 'litoral', ordem: 'Arecales', familia: 'Arecaceae', ameacada: 'Brasil',
    texto: 'Palmeira de tronco único: quem corta para tirar o palmito mata a planta. Seus frutos roxos alimentam muitas aves da mata.' },

  { id: 'borboleta-morfo', nome: 'Borboleta-azul', cientifico: 'Morpho helenor', tipo: 'inseto', ordem: 'Lepidoptera', familia: 'Nymphalidae', voa: true,
    texto: 'O azul não é tinta: vem do jeito como a luz bate nas escamas das asas. Por baixo elas são marrons, com manchas em forma de olho, então a borboleta parece sumir e reaparecer enquanto voa.' },
  { id: 'jatai', nome: 'Jataí', cientifico: 'Tetragonisca angustula', tipo: 'inseto', ordem: 'Hymenoptera', familia: 'Apidae', voa: true,
    texto: 'Abelhinha nativa sem ferrão. Faz um canudinho de cera na entrada do ninho, com abelhas de guarda, e poliniza muitas plantas. Em Santa Catarina há duas jataís quase iguais: esta e a Tetragonisca fiebrigi.' },
  { id: 'formiga-da-embauba', nome: 'Formiga-da-embaúba', cientifico: 'Azteca muelleri', tipo: 'inseto', ordem: 'Hymenoptera', familia: 'Formicidae',
    texto: 'Mora dentro do tronco da embaúba e come bolinhas que a própria árvore produz. O nome homenageia o naturalista Fritz Müller, que estudou essa parceria.' },
  { id: 'vaga-lume', nome: 'Vaga-lume', cientifico: 'Lampyridae (várias espécies)', tipo: 'inseto', ordem: 'Coleoptera', familia: 'Lampyridae', voa: true,
    texto: 'É um besouro, e muitos piscam para namorar. A luz quase não esquenta. Como depende do escuro, sofre com a iluminação das cidades.' },
  { id: 'donzelinha', nome: 'Donzelinha-das-bromélias', cientifico: 'Leptagrion macrurum', tipo: 'inseto', ordem: 'Odonata', familia: 'Coenagrionidae', voa: true,
    texto: 'Prima delicada das libélulas. A espécie confirmada em Santa Catarina é a Leptagrion macrurum. As larvas crescem na água guardada pelas bromélias, então ela precisa dessas plantas para existir.' },
  { id: 'louva-a-deus', nome: 'Louva-a-deus', cientifico: 'Mantodea (várias espécies)', tipo: 'inseto', ordem: 'Mantodea', familia: 'Mantidae',
    texto: 'Fica paradinho, de patas dobradas, até o almoço chegar perto. Gira a cabeça para acompanhar o que se mexe, coisa rara entre os insetos.' },
  { id: 'bicho-pau', nome: 'Bicho-pau', cientifico: 'Cladomorphus phyllinus', tipo: 'inseto', ordem: 'Phasmatodea', familia: 'Phasmatidae',
    texto: 'Um graveto que anda. A fêmea passa de 20 centímetros, não tem asas e consegue ter filhotes sem macho. Eles, menores, têm asas.' },
  { id: 'cigarra', nome: 'Cigarra', cientifico: 'Quesada gigas', tipo: 'inseto', ordem: 'Hemiptera', familia: 'Cicadidae',
    texto: 'Passa anos debaixo da terra, sugando raízes, e sai para cantar quando esquenta. Só os machos cantam, e ela não explode: a casca que fica na árvore é a roupa velha.' },

  { id: 'cutia', nome: 'Cutia', cientifico: 'Dasyprocta azarae', tipo: 'bicho', regiao: 'serra', ordem: 'Rodentia', familia: 'Dasyproctidae',
    texto: 'Come a maioria dos pinhões que acha, mas enterra alguns para depois. Um ou outro escapa e pode brotar, e assim ela planta araucárias sem saber.' },
  { id: 'gralha-azul', nome: 'Gralha-azul', cientifico: 'Cyanocorax caeruleus', tipo: 'bicho', regiao: 'serra', ordem: 'Passeriformes', familia: 'Corvidae',
    texto: 'Famosa por carregar pinhões. Guarda alguns no alto das árvores, e os que caem pelo caminho podem virar araucárias. É parente dos corvos: esperta, barulhenta e sempre em bando.' },
  { id: 'quati', nome: 'Quati', cientifico: 'Nasua nasua', tipo: 'bicho', regiao: 'serra', ordem: 'Carnivora', familia: 'Procyonidae', ambas: true,
    texto: 'Fêmeas e filhotes andam em bandos, com o rabo listrado para cima; os machos adultos costumam andar sozinhos. Fuça tudo com o focinho comprido. Come frutos e bichinhos, e leva sementes no caminho.' },
  { id: 'papagaio-de-peito-roxo', nome: 'Papagaio-de-peito-roxo', cientifico: 'Amazona vinacea', tipo: 'bicho', regiao: 'serra', ordem: 'Psittaciformes', familia: 'Psittacidae', ameacada: 'Brasil',
    texto: 'Adora pinhão. Tinha sumido do Parque Nacional das Araucárias, em Santa Catarina, e voltou a voar lá graças a um projeto de reintrodução iniciado em 2010.' },
  { id: 'saira-sete-cores', nome: 'Saíra-sete-cores', cientifico: 'Tangara seledon', tipo: 'bicho', regiao: 'litoral', ordem: 'Passeriformes', familia: 'Thraupidae',
    texto: 'Um arco-íris de passarinho. Anda em casal ou em grupo pela Mata Atlântica, come frutinhas e ajuda a espalhar algumas sementes.' },
  { id: 'tucano-de-bico-verde', nome: 'Tucano-de-bico-verde', cientifico: 'Ramphastos dicolorus', tipo: 'bicho', regiao: 'litoral', ordem: 'Piciformes', familia: 'Ramphastidae', ambas: true,
    texto: 'O bicão é bem mais leve do que parece. Engole frutos inteiros, como os da juçara, e devolve as sementes longe da árvore-mãe.' },
  { id: 'tamandua-mirim', nome: 'Tamanduá-mirim', cientifico: 'Tamandua tetradactyla', tipo: 'bicho', regiao: 'litoral', ordem: 'Pilosa', familia: 'Myrmecophagidae', ambas: true,
    texto: 'Quase sempre veste um colete preto natural e não tem dentes: pega formigas e cupins com a língua comprida. Assustado, fica em pé e abre os braços.' },
  { id: 'bugio-ruivo', nome: 'Bugio-ruivo', cientifico: 'Alouatta guariba', tipo: 'bicho', regiao: 'litoral', ordem: 'Primates', familia: 'Atelidae', ameacada: 'Brasil', ambas: true,
    texto: 'O ronco dele se ouve de longe na mata. Só o macho adulto é ruivo: fêmeas e filhotes são escuros. Come folhas e frutos, é tranquilo e passa boa parte do dia descansando. Não transmite febre amarela para as pessoas: ele também é vítima.' },
  { id: 'salsa-da-praia', nome: 'Salsa-da-praia', cientifico: 'Ipomoea pes-caprae', tipo: 'planta', regiao: 'restinga', ordem: 'Solanales', familia: 'Convolvulaceae', baixa: true,
    texto: 'Rasteja pela duna da frente, bem perto do mar, e ajuda a segurar a areia. As sementes boiam, aguentam água salgada e viajam pelas correntes.' },
  { id: 'butia-da-praia', nome: 'Butiá-da-praia', cientifico: 'Butia catarinensis', tipo: 'planta', regiao: 'restinga', ordem: 'Arecales', familia: 'Arecaceae', ameacada: 'SC',
    texto: 'Palmeira baixinha que só existe no litoral de Santa Catarina e do Rio Grande do Sul. Dá butiás doces, usados em sucos e geleias, e perde espaço para as construções.' },
  { id: 'pitangueira', nome: 'Pitangueira', cientifico: 'Eugenia uniflora', tipo: 'planta', regiao: 'restinga', ordem: 'Myrtales', familia: 'Myrtaceae',
    texto: 'O nome pitanga quer dizer fruto vermelho. Aves e mamíferos comem a fruta e espalham as sementes. A folha amassada tem o mesmo cheiro dela.' },
  { id: 'aroeira-vermelha', nome: 'Aroeira-vermelha', cientifico: 'Schinus terebinthifolia', tipo: 'planta', regiao: 'restinga', ordem: 'Sapindales', familia: 'Anacardiaceae',
    texto: 'Suas bolinhas vermelhas são vendidas como pimenta-rosa. Na restinga vira um arbusto de tronco torto e é uma das pioneiras. As abelhas adoram suas flores.' },
  { id: 'maria-farinha', nome: 'Maria-farinha', cientifico: 'Ocypode quadrata', tipo: 'inseto', regiao: 'restinga', ordem: 'Decapoda', familia: 'Ocypodidae',
    texto: 'Caranguejo cor de areia que cava tocas na praia. Sai mais à noite para comer. No norte de SC, insetos são boa parte da dieta. De tempos em tempos, vai molhar as brânquias.' },
  { id: 'mamangava', nome: 'Mamangava-de-chão', cientifico: 'Bombus morio', tipo: 'inseto', regiao: 'restinga', ordem: 'Hymenoptera', familia: 'Apidae', voa: true,
    texto: 'Abelha grande, preta e peluda. Na restinga de Imbituba, é uma das principais visitantes do ipê-da-praia e leva pólen de flor em flor.' },
  { id: 'coruja-buraqueira', nome: 'Coruja-buraqueira', cientifico: 'Athene cunicularia', tipo: 'bicho', regiao: 'restinga', ordem: 'Strigiformes', familia: 'Strigidae',
    texto: 'Coruja que mora no chão e aparece também de dia. Nas dunas da Joaquina, em Florianópolis, um estudo mostrou que ela come principalmente insetos.' },
  { id: 'lagartixa-da-praia', nome: 'Lagartixa-da-praia', cientifico: 'Liolaemus occipitalis', tipo: 'bicho', regiao: 'restinga', ordem: 'Squamata', familia: 'Liolaemidae', ameacada: 'Brasil',
    texto: 'Lagarto pequeno, da cor da areia, que vive nas dunas do Sul. Quando se assusta, corre e se enterra na areia. Come insetos, principalmente formigas.' },
  { id: 'mangue-vermelho', nome: 'Mangue-vermelho', cientifico: 'Rhizophora mangle', tipo: 'planta', regiao: 'manguezal', ordem: 'Malpighiales', familia: 'Rhizophoraceae',
    texto: 'A semente brota ainda presa na árvore e cai já como muda, que pode boiar por meses. No Brasil, a espécie só vai até a Praia do Sonho, em Palhoça.' },
  { id: 'mangue-branco', nome: 'Mangue-branco', cientifico: 'Laguncularia racemosa', tipo: 'planta', regiao: 'manguezal', ordem: 'Myrtales', familia: 'Combretaceae',
    texto: 'No cabinho de cada folha há duas glândulas que soltam açúcar. Vai mais ao sul que o mangue-vermelho: chega a Laguna, no fim dos manguezais do Brasil.' },
  { id: 'siriuba', nome: 'Siriúba', cientifico: 'Avicennia schaueriana', tipo: 'planta', regiao: 'manguezal', ordem: 'Lamiales', familia: 'Acanthaceae',
    texto: 'Respira por raízes que saem da lama como dedos e solta pelas folhas o sal que absorve. Também é chamada de mangue-preto e chega até Laguna.' },
  { id: 'algodoeiro-da-praia', nome: 'Algodoeiro-da-praia', cientifico: 'Talipariti pernambucense', tipo: 'planta', regiao: 'manguezal', ordem: 'Malvales', familia: 'Malvaceae',
    texto: 'A flor abre amarela e vai ficando avermelhada. Vive na beira do manguezal e na restinga. Muitos livros ainda usam o nome antigo, Hibiscus pernambucensis.' },
  { id: 'chama-mare', nome: 'Chama-maré', cientifico: 'Leptuca uruguayensis', tipo: 'inseto', regiao: 'manguezal', ordem: 'Decapoda', familia: 'Ocypodidae',
    texto: 'O macho tem uma pinça enorme e outra pequenina. Come o que há de nutritivo na lama e deixa bolinhas de areia perto da toca. Vai até a Argentina.' },
  { id: 'caranguejo-uca', nome: 'Caranguejo-uçá', cientifico: 'Ucides cordatus', tipo: 'inseto', regiao: 'manguezal', ordem: 'Decapoda', familia: 'Ucididae', ameacada: 'SC',
    texto: 'Come folhas caídas e ajuda a devolver os nutrientes delas à lama. Cresce devagar: leva uns 3 anos para virar adulto e pode passar dos 8.' },
  { id: 'guara', nome: 'Guará', cientifico: 'Eudocimus ruber', tipo: 'bicho', regiao: 'manguezal', ordem: 'Pelecaniformes', familia: 'Threskiornithidae', ameacada: 'SC',
    texto: 'A cor vem dos caranguejos que ele come. Ficou uns 150 anos sem registro em Santa Catarina, voltou à Baía da Babitonga em 2011 e já faz ninhos lá.' },
  { id: 'mao-pelada', nome: 'Mão-pelada', cientifico: 'Procyon cancrivorus', tipo: 'bicho', regiao: 'manguezal', ordem: 'Carnivora', familia: 'Procyonidae',
    texto: 'É o guaxinim brasileiro, parente do quati. Sai à noite e come de tudo: frutas, peixes, insetos e caranguejos. A pegada parece uma mãozinha.' },
];

/** Verbetes de ordens e famílias do caderno. */
export const GRUPOS: Record<string, string> = {
  Fabales: 'Ordem das leguminosas e parentes. Muitas têm bactérias nas raízes que adubam o solo, uma ajuda e tanto para a mata que está voltando.',
  Fabaceae: 'Família do feijão, do ingá e do pau-brasil. O fruto costuma ser uma vagem.',
  Aquifoliales: 'Ordem pequena, de arbustos e árvores que em geral têm folhas firmes e frutinhos redondos.',
  Aquifoliaceae: 'Família da erva-mate e do azevinho. Todas as espécies são do gênero Ilex.',
  Myrtales: 'Ordem que junta goiabeiras, manacás e eucaliptos.',
  Myrtaceae: 'Família da goiaba, da pitanga e da jabuticaba, uma das mais ricas em espécies da Mata Atlântica.',
  Melastomataceae: 'Família dos manacás e quaresmeiras. Dá para reconhecer pelas folhas com nervuras curvas, que vão de uma ponta à outra.',
  Cyatheales: 'Ordem das samambaias arborescentes, que em geral formam um caule alto parecido com tronco.',
  Dicksoniaceae: 'Família do xaxim. São samambaias grandes, sem flores nem sementes: elas se espalham por esporos.',
  Laurales: 'Ordem de linhagem antiga entre as plantas com flores, com muitas espécies perfumadas.',
  Lauraceae: 'Família das canelas, do louro e do abacate. Seus frutos alimentam muitas aves.',
  Pinales: 'Ordem dos pinheiros e parentes, que têm sementes em pinhas e não em frutos. Classificações mais novas põem a araucária em uma ordem própria, Araucariales.',
  Araucariaceae: 'Família antiga de coníferas, que já existia no tempo dos dinossauros. Hoje vive quase só no hemisfério sul.',
  Rosales: 'Ordem variada, com rosas, figueiras, amoreiras e urtigas.',
  Urticaceae: 'Família das urtigas e das embaúbas. Nem todas queimam a pele.',
  Alismatales: 'Ordem com muitas plantas de lugares úmidos, das aquáticas aos antúrios.',
  Araceae: 'Família do antúrio, da jiboia e do guaimbê. O que parece uma flor é um conjunto de florzinhas em uma espiga, protegido por uma folha especial.',
  Poales: 'Ordem do capim, do milho, do bambu e também das bromélias.',
  Bromeliaceae: 'Família das bromélias e do abacaxi, quase toda das Américas. Muitas vivem em cima de outras plantas sem prejudicá-las.',
  Asparagales: 'Ordem dos aspargos, das cebolas, das íris e das orquídeas.',
  Orchidaceae: 'Família das orquídeas, uma das maiores do mundo das plantas. As sementes são finas como pó e precisam de um fungo parceiro para germinar.',
  Arecales: 'Ordem das palmeiras.',
  Arecaceae: 'Família das palmeiras, como o coqueiro, o jerivá e a juçara.',
  Lepidoptera: 'Ordem das borboletas e mariposas. O nome quer dizer “asas com escamas”. Passam por metamorfose completa: ovo, lagarta, pupa e adulto.',
  Nymphalidae: 'A maior família de borboletas. Parecem ter só quatro patas, porque as duas da frente são curtinhas.',
  Hymenoptera: 'Ordem das abelhas, vespas e formigas. Muitas vivem em sociedades com rainha e operárias.',
  Apidae: 'Família das abelhas mais conhecidas, incluindo a europeia, as mamangavas e as nativas sem ferrão.',
  Formicidae: 'Família de todas as formigas. Vivem em colônias e conversam principalmente por cheiros.',
  Coleoptera: 'Ordem dos besouros e joaninhas, a que tem mais espécies descritas entre os insetos. O primeiro par de asas vira uma casquinha protetora.',
  Lampyridae: 'Família dos besouros com luz na barriga: os vaga-lumes. As larvas comem caracóis e lesmas.',
  Odonata: 'Ordem das libélulas e donzelinhas. Crescem na água e, adultas, caçam outros insetos no ar.',
  Coenagrionidae: 'Família de donzelinhas pequenas e finas, que em geral pousam com as asas fechadas.',
  Mantodea: 'Ordem dos louva-a-deus. São parentes próximos das baratas e dos cupins.',
  Mantidae: 'A família de louva-a-deus mais conhecida, embora existam várias outras. Só na Ilha de Santa Catarina já acharam nove famílias.',
  Phasmatodea: 'Ordem dos bichos-pau e bichos-folha, campeões em se disfarçar de planta.',
  Phasmatidae: 'Família de bichos-pau que inclui alguns dos insetos mais compridos do mundo.',
  Hemiptera: 'Ordem das cigarras, percevejos e pulgões. Em vez de mastigar, bebem por um canudinho.',
  Cicadidae: 'Família das cigarras. O som dos machos vem de membranas na barriga, que vibram muito rápido.',
  Rodentia: 'Ordem dos roedores, a maior entre os mamíferos. Os dentes da frente nunca param de crescer.',
  Dasyproctidae: 'Família das cutias e cutiaras, grandes plantadoras de árvores.',
  Passeriformes: 'Ordem dos passarinhos, que reúne mais da metade das aves do mundo.',
  Corvidae: 'Família dos corvos, gaios e gralhas, conhecidos pela inteligência.',
  Thraupidae: 'Família das saíras, sanhaços e tiês, das Américas e muito coloridos.',
  Carnivora: 'Ordem de gatos, cachorros, focas e quatis. Apesar do nome, muitos comem de tudo.',
  Procyonidae: 'Família dos quatis e guaxinins, curiosos e bons de escalada.',
  Psittaciformes: 'Ordem dos papagaios, araras e periquitos.',
  Psittacidae: 'Família dos papagaios e araras das Américas e de parte da África. Têm dois dedos para a frente e dois para trás.',
  Piciformes: 'Ordem dos tucanos e pica-paus. Muitos fazem ninho em ocos de árvores.',
  Ramphastidae: 'Família dos tucanos e araçaris, que só existe nas Américas.',
  Pilosa: 'Ordem das preguiças e dos tamanduás.',
  Myrmecophagidae: 'Família do tamanduá-mirim e do tamanduá-bandeira, especialistas em formigas e cupins.',
  Primates: 'Ordem dos macacos, dos lêmures e a nossa também.',
  Atelidae: 'Família dos bugios, muriquis e macacos-aranha, que usam o rabo como uma quinta mão.',
  Malpighiales: 'Uma das maiores ordens de plantas com flores. Junta parentes bem diferentes, como a mandioca, o maracujá, as violetas e o mangue-vermelho.',
  Rhizophoraceae: 'Família do mangue-vermelho. As espécies de manguezal têm raízes aéreas, aguentam sal e soltam mudas já brotadas.',
  Combretaceae: 'Família do mangue-branco. Tem árvores, arbustos e cipós, e só alguns gêneros vivem em manguezais.',
  Lamiales: 'Ordem da hortelã e da lavanda, espalhada pelo mundo todo. Inclui até algumas plantas carnívoras.',
  Acanthaceae: 'Família da siriúba. Quase todas são ervas, arbustos e trepadeiras de lugares quentes.',
  Malvales: 'Ordem que junta o cacau, o algodão e seus parentes. Muitas têm casca cheia de fibras.',
  Malvaceae: 'Família do algodão, do cacau e do quiabo. O algodoeiro-da-praia também é dela.',
  Decapoda: 'Ordem dos caranguejos, siris, camarões e lagostas. O nome quer dizer “dez patas”, contando as pinças.',
  Ocypodidae: 'Família da maria-farinha e dos chama-marés, caranguejos que cavam tocas e têm olhos em hastes.',
  Ucididae: 'Família pequenina, com um só gênero e duas espécies. Uma delas é o caranguejo-uçá.',
  Pelecaniformes: 'Ordem de aves ligadas à água, como pelicanos, garças, guarás e colhereiros.',
  Threskiornithidae: 'Família dos guarás, tapicurus e colhereiros. O bico é comprido: curvo em uns, em forma de colher em outros.',
  Solanales: 'Ordem da batata, do tomate, do pimentão e também da batata-doce.',
  Convolvulaceae: 'Família da batata-doce e das campainhas. Muitas são trepadeiras ou rasteiras, com flores em forma de funil.',
  Sapindales: 'Ordem que junta a laranjeira, a mangueira, o cedro e as aroeiras.',
  Anacardiaceae: 'Família da manga, do caju e das aroeiras. Algumas têm uma resina que irrita a pele.',
  Strigiformes: 'Ordem das corujas. Os olhos ficam virados para a frente, e o pescoço gira muito para compensar.',
  Strigidae: 'Família da maioria das corujas. A suindara, de cara em forma de coração, fica em outra, a Tytonidae.',
  Squamata: 'Ordem dos lagartos e das serpentes, répteis de corpo coberto por escamas.',
  Liolaemidae: 'Família de lagartos da América do Sul. Várias espécies vivem na areia e se enterram nela.',
};

export const porId = new Map(ESPECIES.map((e) => [e.id, e]));

export interface Area { regiao: Regiao; plantas: Especie[]; insetos: Especie[]; bicho: Especie }

/** Quantas áreas restauradas abrem cada região. As outras já começam abertas. */
export const ABRE_COM: Partial<Record<Regiao, number>> = { manguezal: 5 };
export const abertas = (restauradas: number) => REGIOES.filter((r) => restauradas >= (ABRE_COM[r] ?? 0));
/** Região de uma área ainda não jogada. */
export const sortearRegiao = (nivel: number, numero: number, restauradas: number): Regiao => {
  const lista = abertas(restauradas);
  return lista[(nivel + numero) % lista.length];
};
/** Quem pode aparecer em uma região. Os insetos sem região vivem na serra e no litoral. */
export const daRegiao = (r: Regiao) => ESPECIES.filter((e) => (e.regiao ? e.regiao === r : r === 'serra' || r === 'litoral'));

/**
 * Quais espécies vivem na área de cada desafio. É fixo: depende só do nível, do número e da região.
 * Sem região, vale a divisão antiga, para que as áreas já jogadas não mudem.
 */
export function areaDe(nivel: number, numero: number, gravada?: Regiao): Area {
  const regiao: Regiao = gravada ?? ((nivel + numero) % 2 ? 'serra' : 'litoral');
  const k = gravada ? Math.floor(numero / 4) + nivel : Math.floor((nivel + numero) / 2) + nivel;
  const aqui = daRegiao(regiao);
  const flora = aqui.filter((e) => e.tipo === 'planta'), miudos = aqui.filter((e) => e.tipo === 'inseto'), fauna = aqui.filter((e) => e.tipo === 'bicho');
  // Com seis plantas, faltam duas em cada área, com três posições de distância entre elas.
  const plantas = flora.length > 4 ? flora.filter((_, i) => i % 3 !== k % 3) : flora;
  const insetos = (miudos.length > 2 ? [0, 3, 6] : [0, 1]).map((d) => miudos[(k + d) % miudos.length]);
  return { regiao, plantas, insetos, bicho: fauna[k % fauna.length] };
}

/** Uma planta nova logo na primeira palavra e a cada quarto da área. */
const PARTE_PLANTAS = [0, 0.25, 0.5, 0.75];
const RARAS_INSETOS = [1, 4, 10];

/** Espécies que já voltaram, conforme as palavras achadas. */
export function presentes(a: Area, achadas: number, total: number, raras: number) {
  const parte = total ? achadas / total : 0;
  return {
    parte,
    plantas: a.plantas.filter((_, i) => parte > PARTE_PLANTAS[i]),
    insetos: a.insetos.filter((_, i) => raras >= RARAS_INSETOS[i]),
    bichos: total > 0 && achadas >= total ? [a.bicho] : [],
  };
}

export interface Meta {
  especie: Especie; voltou: boolean;
  /** quantas palavras (comuns ou raras) ainda faltam */ faltam: number;
  /** quanto do caminho desde a meta anterior já foi andado, de 0 a 1 */ andado: number;
}
/** As espécies da área, com o que falta para cada uma voltar. */
export function metas(a: Area, achadas: number, total: number, raras: number): Meta[] {
  const trilha = (lista: Especie[], alvos: number[], tem: number) => lista.map((especie, i) => {
    const antes = i ? alvos[i - 1] : 0;
    return {
      especie, voltou: tem >= alvos[i], faltam: Math.max(0, alvos[i] - tem),
      andado: Math.min(1, Math.max(0, (tem - antes) / (alvos[i] - antes))),
    };
  });
  return [
    ...trilha(a.plantas, PARTE_PLANTAS.map((t) => Math.floor(t * total) + 1), achadas),
    ...trilha(a.insetos, RARAS_INSETOS, raras),
    ...trilha([a.bicho], [total], achadas),
  ];
}
export type Presentes = ReturnType<typeof presentes>;
export const todas = (p: Presentes) => [...p.plantas, ...p.insetos, ...p.bichos];
