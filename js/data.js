/* Miado do Gato · dados do jogo (perguntas, cartas, sequências...) */
(function () {
  const MG = (window.MG = window.MG || {});

  MG.CATS = [
    { id: 0, name: 'Básico', icon: '🧬', color: '#7FD6C8' },
    { id: 1, name: 'Cariótipo', icon: '📸', color: '#B79CFF' },
    { id: 2, name: 'A Síndrome', icon: '🐱', color: '#F5B73B' },
    { id: 3, name: 'Deleção & Meiose', icon: '✂️', color: '#F08FA8' },
    { id: 4, name: 'Vida & Clínica', icon: '🩺', color: '#7FB5F5' },
  ];

  let qid = 0;
  const q = (cat, lv, text, a, w, why) => ({ id: ++qid, cat, lv, q: text, a, w, why });

  MG.Q = [
    // ---- 0 · Básico
    q(0, 1, 'Quantos cromossomos tem uma célula humana normal?', '46', ['23', '44', '48'], 'Temos 46 cromossomos, organizados em 23 pares: um de cada par vem da mãe e o outro, do pai.'),
    q(0, 1, 'Quantos pares de cromossomos tem uma pessoa?', '23', ['22', '44', '46'], '46 cromossomos formam 23 pares: 22 de autossomos e 1 par de cromossomos sexuais.'),
    q(0, 2, 'O braço curto de um cromossomo é chamado de:', 'p', ['q', 'c', 'm'], 'O “p” vem do francês petit (pequeno). O braço longo é o “q”.'),
    q(0, 2, 'Quais são os cromossomos sexuais de uma mulher?', 'XX', ['XY', 'XO', 'YY'], 'Mulheres têm XX; homens têm XY.'),
    q(0, 3, 'Qual região prende as cromátides-irmãs e é onde o fuso “puxa” o cromossomo?', 'Centrômero', ['Telômero', 'Nucléolo', 'Gene'], 'As fibras do fuso se prendem ao centrômero durante a divisão celular.'),
    q(0, 3, 'O DNA, enrolado e compactado com proteínas, forma os:', 'Cromossomos', ['Ribossomos', 'Lisossomos', 'Vírus'], 'Quando a célula vai se dividir, o DNA se compacta e os cromossomos ficam visíveis.'),
    q(0, 3, 'Em 1956 descobriu-se que o número de cromossomos humanos é:', '46', ['48', '44', '23'], 'Antes disso, acreditava-se que fossem 48. Em 1956 confirmou-se que são 46.'),
    q(0, 4, 'Quantos pares de autossomos o ser humano tem?', '22', ['23', '44', '46'], 'São 22 pares de autossomos (1 a 22), mais 1 par sexual.'),
    q(0, 4, 'Como se chamam as “pontas” protetoras dos cromossomos?', 'Telômeros', ['Centrômeros', 'Cromátides', 'Histonas'], 'Os telômeros protegem as extremidades. O gene TERT (telomerase), que fica no 5p, ajuda a mantê-los.'),
    q(0, 5, 'A região 5p15, afetada na síndrome, fica em qual parte do cromossomo 5?', 'Ponta do braço curto', ['Centrômero', 'Ponta do braço longo', 'Meio do braço longo'], '5p15 = cromossomo 5, braço p (curto), região 1, banda 5. Quanto maior o número, mais longe do centrômero.'),

    // ---- 1 · Cariótipo
    q(1, 1, 'O que é um cariótipo?', 'A foto dos cromossomos organizados em pares', ['O mapa de um único gene', 'Um exame de açúcar no sangue', 'Um tipo de célula do sangue'], 'Cariótipo é a imagem dos cromossomos de uma pessoa, organizados em pares, do maior para o menor.'),
    q(1, 2, 'Em que ordem os pares são organizados no cariótipo?', 'Do maior para o menor', ['Do menor para o maior', 'Por cor', 'Em ordem aleatória'], 'Os autossomos vão do maior (1) ao menor (22). Os cromossomos sexuais ficam no final.'),
    q(1, 2, 'O cariótipo é feito com as células em qual fase da divisão?', 'Metáfase', ['Interfase', 'Telófase', 'Citocinese'], 'Na metáfase os cromossomos estão mais condensados e visíveis.'),
    q(1, 3, 'Qual substância trava as células em metáfase para fazer o cariótipo?', 'Colchicina', ['Insulina', 'Penicilina', 'Hemoglobina'], 'A colchicina impede o fuso de funcionar e “congela” as células em metáfase.'),
    q(1, 3, 'O que significa o cariótipo 46,XY?', 'Homem com 46 cromossomos, sem alterações', ['Mulher com 46 cromossomos', 'Homem com 47 cromossomos', 'Mulher com Síndrome de Down'], '46 é o total de cromossomos e XY indica o sexo masculino.'),
    q(1, 4, 'Qual é o cariótipo de um menino com a Síndrome do Miado do Gato?', '46,XY,del(5p)', ['47,XY,+5', '46,XX,del(5p)', '45,X,del(5q)'], '46 cromossomos, sexo masculino (XY) e deleção (del) no braço curto (p) do cromossomo 5.'),
    q(1, 4, 'Qual técnica usa sondas fluorescentes para achar deleções muito pequenas?', 'FISH', ['Hemograma', 'Raio X', 'Ultrassom'], 'O FISH enxerga pedaços que o cariótipo comum pode não mostrar.'),
    q(1, 5, 'Como se escreve o cariótipo de uma menina com a síndrome?', '46,XX,del(5p)', ['46,XX,+5p', '47,XX,del(5)', '46,XY,del(5q)'], 'del = deleção; 5p = braço curto do cromossomo 5; XX = sexo feminino.'),
    q(1, 5, 'O que significa a notação 5p15.2?', 'Cromossomo 5, braço curto, região 1, banda 5, sub-banda 2', ['15,2 centímetros de DNA', 'Cinco pares de 15 genes', 'O quinto exame, de 15,2 mL'], 'As bandas funcionam como um “endereço” dentro do cromossomo.'),

    // ---- 2 · A Síndrome
    q(2, 2, 'O nome francês “cri-du-chat”, usado para a síndrome, significa:', 'Grito do gato', ['Casa do gato', 'Medo de gato', 'Cuidado com o gato'], 'Cri-du-chat quer dizer “grito do gato”, por causa do choro agudo dos bebês.'),
    q(2, 1, 'Qual cromossomo é afetado na Síndrome do Miado do Gato?', 'Cromossomo 5', ['Cromossomo 21', 'Cromossomo 13', 'Cromossomo X'], 'Falta um pedaço do braço curto do cromossomo 5 (5p−).'),
    q(2, 1, 'De onde vem o nome da síndrome?', 'Do choro agudo do bebê, parecido com um miado', ['De um gene encontrado em gatos', 'Do formato do rosto', 'Do sobrenome do médico'], 'Cri-du-chat significa “grito de gato” em francês.'),
    q(2, 2, 'Quem descreveu a síndrome em 1963?', 'Jérôme Lejeune', ['Gregor Mendel', 'Charles Darwin', 'Rosalind Franklin'], 'Lejeune é o geneticista francês que também ligou a Síndrome de Down ao cromossomo 21.'),
    q(2, 2, 'Qual é outro nome da Síndrome do Miado do Gato?', 'Síndrome 5p−', ['Síndrome 21+', 'Síndrome XO', 'Síndrome 13q'], 'Também é chamada de cri-du-chat, síndrome 5p− ou monossomia parcial do 5p.'),
    q(2, 3, 'Com que frequência a síndrome ocorre, aproximadamente?', '1 em 20 a 50 mil nascimentos', ['1 em 100', '1 em 500', '1 em 5 milhões'], 'É rara, mas está entre as síndromes de deleção cromossômica mais comuns.'),
    q(2, 4, 'A síndrome é uma alteração:', 'Estrutural, do tipo deleção', ['Numérica, do tipo trissomia', 'Numérica, do tipo monossomia', 'Só dos cromossomos sexuais'], 'A pessoa tem 46 cromossomos, mas falta um pedaço do 5.'),
    q(2, 4, 'Quantos cromossomos tem uma pessoa com a síndrome?', '46', ['45', '47', '48'], 'O número é o normal; só o cromossomo 5 está mais curto.'),
    q(2, 5, 'Em cerca de quantos casos a alteração é herdada de um pai ou mãe com translocação equilibrada?', 'Cerca de 10%', ['Cerca de 50%', 'Cerca de 90%', 'Quase 100%'], 'A maioria (≈ 90%) é “de novo”: surge por acaso na formação do óvulo ou do espermatozoide.'),
    q(2, 5, 'Qual gene da região 5p está ligado à deficiência intelectual mais grave?', 'CTNND2', ['BRCA1', 'TP53', 'CFTR'], 'A perda do CTNND2 é associada à deficiência intelectual mais grave em alguns casos.'),

    // ---- 3 · Deleção & Meiose
    q(3, 1, 'O que é uma deleção?', 'Perda de um pedaço do cromossomo', ['Um cromossomo a mais', 'Troca de lugar entre dois cromossomos', 'Cópia extra de um gene'], 'Deleção = um pedaço do cromossomo some.'),
    q(3, 2, 'Qual divisão celular forma os gametas (óvulo e espermatozoide)?', 'Meiose', ['Mitose', 'Fecundação', 'Apoptose'], 'A meiose gera 4 células com 23 cromossomos cada.'),
    q(3, 2, 'Qual destas é uma alteração NUMÉRICA?', 'Síndrome de Down (47,+21)', ['Síndrome do Miado do Gato', 'Uma deleção do 5p', 'Uma translocação equilibrada'], 'Down é trissomia do 21: há um cromossomo a mais (47). As outras são estruturais.'),
    q(3, 3, 'Quanto maior o pedaço perdido do 5p, em geral…', 'mais grave é o quadro', ['mais leve é o quadro', 'não muda nada', 'o choro desaparece'], 'Deleções maiores tendem a causar atrasos mais graves.'),
    q(3, 3, 'Quantas células, e com quantos cromossomos, a meiose forma a partir de uma célula de 46?', '4 células com 23', ['2 células com 46', '4 células com 46', '2 células com 23'], 'A meiose reduz o número de cromossomos à metade e forma 4 gametas.'),
    q(3, 4, 'Em qual fase da meiose ocorre o crossing-over?', 'Prófase I', ['Metáfase II', 'Anáfase I', 'Telófase II'], 'Na prófase I os cromossomos homólogos se pareiam e trocam pedaços. Um erro aí pode quebrar o cromossomo.'),
    q(3, 4, 'Qual é a forma mais comum da deleção no 5p?', 'Terminal (perde a ponta)', ['Intersticial (perde o meio)', 'Cromossomo em anel', 'Duplicação'], 'Na deleção terminal perde-se a ponta do braço curto.'),
    q(3, 5, 'Por que o fragmento solto do cromossomo se perde na divisão?', 'Não tem centrômero, então o fuso não o puxa', ['Porque ele derrete', 'Porque a célula o guarda para depois', 'Porque ele vira outro gene'], 'Sem centrômero, as fibras do fuso não se prendem ao pedaço, que fica para trás.'),
    q(3, 5, 'Em uma translocação equilibrada, o que acontece?', 'Pedaços trocam de lugar, sem perda de material', ['Sobra um cromossomo inteiro', 'Falta um cromossomo inteiro', 'O DNA fica sem centrômero'], 'A pessoa costuma ser saudável, mas pode gerar gametas com falta ou sobra de material.'),

    // ---- 4 · Vida & Clínica
    q(4, 1, 'Qual é um sinal típico nos bebês com a síndrome?', 'Choro agudo, parecido com miado', ['Voz muito grave', 'Pelos pelo corpo todo', 'Cabeça muito grande'], 'O choro agudo costuma ser ouvido logo após o nascimento.'),
    q(4, 2, 'A síndrome tem cura?', 'Não, o tratamento é de suporte', ['Sim, com antibióticos', 'Sim, com uma cirurgia', 'Sim, desaparece aos 10 anos'], 'O apoio inclui fisioterapia, fonoaudiologia, terapia ocupacional e educação inclusiva.'),
    q(4, 2, 'O que é microcefalia?', 'Cabeça menor que o esperado', ['Mandíbula pequena', 'Olhos afastados', 'Músculos fracos'], 'Micro = pequeno; cefalia = cabeça.'),
    q(4, 3, 'Hipotonia significa:', 'Músculos com pouca força (“moles”)', ['Cabeça pequena', 'Olhos muito afastados', 'Dedos unidos'], 'É o tônus muscular baixo: o bebê parece “molinho”.'),
    q(4, 3, 'Qual exame mostra o braço curto do cromossomo 5 menor?', 'Cariótipo', ['Hemograma', 'Eletrocardiograma', 'Raio X de tórax'], 'O cariótipo (ou o FISH e o microarray) confirma a deleção.'),
    q(4, 3, 'O que é hipertelorismo?', 'Olhos muito afastados', ['Orelhas grandes', 'Nariz pequeno', 'Queixo alongado'], 'Hiper = excesso; telorismo = distância entre os olhos.'),
    q(4, 3, 'Qual terapia ajuda na fala e na comunicação?', 'Fonoaudiologia', ['Fisioterapia', 'Cardiologia', 'Radiologia'], 'Gestos, língua de sinais e figuras também ajudam na comunicação.'),
    q(4, 4, 'O NIPT, usado antes do nascimento, analisa:', 'DNA do bebê no sangue da mãe', ['Raio X do bebê', 'O leite materno', 'A pressão da mãe'], 'É uma triagem: um resultado positivo precisa de confirmação (ex.: amniocentese).'),
    q(4, 4, 'Qual destes é um sinal típico nas mãos?', 'Prega palmar única', ['Seis dedos', 'Unhas azuis', 'Dedos muito longos'], 'Uma só linha atravessa a palma da mão.'),
    q(4, 4, 'Qual terapia trabalha movimento e força?', 'Fisioterapia', ['Fonoaudiologia', 'Oftalmologia', 'Genética'], 'A fisioterapia ajuda na hipotonia e na coordenação motora.'),
    q(4, 5, 'Aproximadamente que parcela dos pacientes tem cardiopatia congênita?', '15% a 20%', ['1% a 2%', '50% a 60%', 'Quase todos'], 'Por isso o acompanhamento cardiológico faz parte do cuidado.'),
    q(4, 5, 'Sobre o choro característico, qual afirmação está correta?', 'Costuma diminuir com o tempo', ['Dura a vida inteira igual', 'Só aparece na adolescência', 'Não existe de verdade'], 'O choro agudo tende a ficar menos marcante ao longo dos anos.'),
  ];

  // ---- Mito ou Verdade
  const t = (s, a, why) => ({ t: s, a, why });
  MG.TF = [
    t('A Síndrome do Miado do Gato é contagiosa.', false, 'Não é contagiosa. É uma alteração genética.'),
    t('Quem tem a síndrome tem 46 cromossomos.', true, 'O número é normal; só o cromossomo 5 está mais curto.'),
    t('A síndrome é causada pela perda de parte do cromossomo 5.', true, 'É uma deleção no braço curto do 5 (5p−).'),
    t('A maioria dos casos é herdada dos pais.', false, 'Cerca de 90% dos casos são “de novo”, surgidos por acaso.'),
    t('Existe cura para a síndrome.', false, 'Não há cura. O tratamento é de suporte.'),
    t('O choro agudo costuma diminuir com o tempo.', true, 'Ele é típico do bebê e tende a ficar menos marcante.'),
    t('A falha costuma acontecer na formação dos gametas (meiose).', true, 'Um erro na meiose pode quebrar o cromossomo 5.'),
    t('A síndrome é uma trissomia.', false, 'É uma deleção (estrutural). Trissomia é cromossomo a mais.'),
    t('A deleção acontece no braço longo (q) do cromossomo 5.', false, 'Acontece no braço curto, o p.'),
    t('O cariótipo pode mostrar o braço curto do 5 menor.', true, 'É um dos exames que confirmam o diagnóstico.'),
    t('Pessoas com a síndrome podem chegar à vida adulta.', true, 'Muitas chegam, em geral com apoio e limitações importantes.'),
    t('Fisioterapia e fonoaudiologia ajudam no tratamento.', true, 'A estimulação precoce melhora a qualidade de vida.'),
    t('Lejeune, que descreveu a síndrome, também ligou a Síndrome de Down ao cromossomo 21.', true, 'Jérôme Lejeune: Down em 1959; Miado do Gato em 1963.'),
    t('A síndrome acontece porque os pais fizeram algo errado na gravidez.', false, 'Não. Na maioria dos casos o evento é casual.'),
    t('Quanto maior o pedaço perdido, mais leve costuma ser o quadro.', false, 'É o contrário: deleções maiores tendem a ser mais graves.'),
    t('O cromossomo solto, sem centrômero, não é puxado pelo fuso e se perde.', true, 'Sem centrômero, o fuso não consegue puxar o fragmento.'),
    t('A Síndrome do Miado do Gato é uma alteração numérica.', false, 'É estrutural: a pessoa tem 46 cromossomos.'),
    t('Os cromossomos do cariótipo são organizados do maior para o menor.', true, 'Autossomos de 1 a 22, e os sexuais ao final.'),
  ];

  // ---- Memória (termo ↔ significado)
  MG.MEM = [
    ['Deleção', 'Perda de um pedaço do cromossomo'],
    ['Hipotonia', 'Músculos “moles”, com pouca força'],
    ['Microcefalia', 'Cabeça menor que o esperado'],
    ['Hipertelorismo', 'Olhos muito afastados'],
    ['Micrognatia', 'Mandíbula pequena'],
    ['Centrômero', 'Prende as cromátides e o fuso'],
    ['Telômero', 'Ponta protetora do cromossomo'],
    ['Braço p', 'O braço curto do cromossomo'],
    ['Cariótipo', 'Foto dos cromossomos em pares'],
    ['Meiose', 'Divisão que forma os gametas'],
    ['Colchicina', 'Trava as células na metáfase'],
    ['FISH', 'Sondas fluorescentes que acham deleções'],
  ];

  // ---- Ordem certa
  MG.SEQ = [
    { id: 'cariotipo', title: 'Como o cariótipo é feito', steps: ['Coletar sangue', 'Cultivar as células', 'Travar na metáfase com colchicina', 'Espalhar e corar os cromossomos', 'Fotografar e organizar os pares'] },
    { id: 'delecao', title: 'Como a deleção acontece', steps: ['A meiose forma os gametas', 'Na prófase I ocorre o crossing-over', 'O cromossomo 5 quebra e solta um fragmento', 'O fragmento, sem centrômero, se perde', 'O gameta com 5p− fecunda e surge a síndrome'] },
    { id: 'zoom', title: 'Da célula ao gene', steps: ['Célula', 'Núcleo', 'Cromossomo', 'DNA', 'Gene'] },
    { id: 'diag', title: 'Do bebê ao diagnóstico', steps: ['O bebê nasce com choro agudo e hipotonia', 'O médico suspeita pela avaliação clínica', 'Coleta-se sangue para o exame genético', 'O cariótipo mostra o 5p menor', 'A família recebe aconselhamento genético'] },
  ];

  // ---- Nomenclatura
  MG.NOMEN = [
    { t: 'Menina sem alterações', a: '46,XX' },
    { t: 'Menino sem alterações', a: '46,XY' },
    { t: 'Menina com a Síndrome do Miado do Gato', a: '46,XX,del(5p)', star: true },
    { t: 'Menino com a Síndrome do Miado do Gato', a: '46,XY,del(5p)', star: true },
    { t: 'Menina com Síndrome de Down (trissomia do 21)', a: '47,XX,+21' },
    { t: 'Menina com Síndrome de Turner (um único X)', a: '45,X' },
  ];
  MG.NOMEN_TOKENS = ['46', '47', '45', 'XX', 'XY', 'X', ',', 'del', '(', ')', '5p', '5q', '+21', '+5'];

  // ---- Mia, a mascote
  MG.MIA = {
    ok: ['Miau-ravilhoso!', 'Isso aí, geneticista!', 'Acertou em cheio!', 'Cromossomicamente perfeito!', 'Que olho clínico!'],
    bad: ['Quase! Vamos aprender com esse.', 'Os cromossomos embaralharam…', 'Sem estresse, é assim que se aprende.', 'Miau… tente a próxima!'],
    hi: ['Oi! Eu sou a Mia. Vamos estudar genética?', 'Pronta para o próximo desafio?'],
  };

  MG.RANKS = [
    [0, 'Estagiário(a) de Genética'],
    [4, 'Citogeneticista Júnior'],
    [9, 'Geneticista Pleno'],
    [16, 'Mestre dos Cariótipos'],
    [22, 'Lenda do Cromossomo 5'],
  ];
})();
