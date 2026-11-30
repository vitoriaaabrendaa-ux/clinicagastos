/* =========================================================
   perguntas.js — perguntas do processo seletivo
   Usado pelo formulário público (candidatura.html) e pela
   aba Banco de talentos. Para mudar uma pergunta, mude aqui.
   col: true  → vai para uma coluna própria da tabela candidatos
   sem col    → vai para o campo "respostas" (jsonb)
   ========================================================= */
const VAGA_PADRAO = 'Estágio em Nutrição';

const SECOES = [
  { t:'Informações pessoais e localização', d:'Para a gente saber quem é você e como chegaria até a clínica.', campos:[
    {k:'nome', t:'Nome completo', tipo:'curta', req:true, col:true, ph:'Seu nome completo'},
    {k:'email', t:'E-mail', tipo:'email', req:true, col:true, ph:'voce@email.com'},
    {k:'telefone', t:'Telefone/WhatsApp com DDD', tipo:'tel', req:true, col:true, ph:'(85) 99999-9999'},
    {k:'endereco', t:'Qual o seu endereço?', tipo:'curta', req:true, col:true, ph:'Rua, número, bairro, cidade'},
    {k:'deslocamento', t:'Como seria seu deslocamento até a Sensium Clinic?', tipo:'longa', req:true, dica:'Exemplo: transporte público, carro próprio, uber…'}
  ]},
  { t:'Formação acadêmica', d:'Conte sobre sua graduação em Nutrição.', campos:[
    {k:'instituicao', t:'Instituição de ensino', tipo:'curta', req:true, col:true},
    {k:'semestre', t:'Período ou semestre atual', tipo:'curta', req:true, col:true, ph:'Ex: 6º semestre'},
    {k:'conclusao', t:'Previsão de conclusão do curso', tipo:'curta', req:true, col:true, ph:'Ex: dezembro de 2027'},
    {k:'aulas', t:'Horário das aulas e atividades', tipo:'radio', req:true, col:true, ops:['Manhã','Tarde','Integral']},
    {k:'formacao', t:'Descreva sua formação acadêmica até aqui', tipo:'longa', req:true, dica:'Inclua disciplinas de maior interesse, trabalhos relevantes, projetos acadêmicos e temas que deseja aprofundar.'}
  ]},
  { t:'Disponibilidade de dias, turnos e horários', d:'Informe sua disponibilidade real para conciliar estágio e graduação.', campos:[
    {k:'dias', t:'Em quais dias da semana você tem disponibilidade?', tipo:'check', req:true, col:true, ops:['Segunda-feira','Terça-feira','Quarta-feira','Quinta-feira','Sexta-feira','Sábado']},
    {k:'turnos', t:'Em quais turnos você tem disponibilidade?', tipo:'check', req:true, col:true, ops:['Manhã','Tarde','Noite']},
    {k:'horarios', t:'Informe os horários específicos disponíveis em cada dia', tipo:'longa', req:true, dica:'Exemplo: segunda e quarta, das 8h às 12h; terça e quinta, das 14h às 18h; sexta à noite.'},
    {k:'inicio', t:'A partir de quando você poderia iniciar?', tipo:'curta', req:true, col:true},
    {k:'mudancas', t:'Há aulas, atividades fixas ou mudanças previstas que possam afetar sua disponibilidade?', tipo:'longa', req:true, dica:'Se não houver, responda “Não”.'}
  ]},
  { t:'Experiências acadêmicas', d:'Monitorias, ligas, pesquisas, cursos, congressos e palestras.', campos:[
    {k:'exp_academicas', t:'Descreva suas experiências acadêmicas relevantes', tipo:'longa', dica:'Exemplos: monitorias, ligas acadêmicas, iniciação científica, projetos de extensão, grupos de estudo, pesquisas e trabalhos apresentados. Informe instituição, período, atividades e aprendizados.'},
    {k:'cursos', t:'Liste cursos, congressos, simpósios, jornadas, workshops e palestras relevantes', tipo:'longa', dica:'Exemplos: nome do evento ou curso, ano, carga horária aproximada e principais temas.'},
    {k:'areas_interesse', t:'Em quais áreas da Nutrição você mais se aprofundou ou tem maior interesse?', tipo:'longa', dica:'Exemplos: Nutrição Clínica, Saúde da mulher, saúde intestinal, comportamental, Esportiva, Materno-infantil, Saúde Coletiva, UAN e pesquisa…'},
    {k:'producoes', t:'Caso tenha, compartilhe outras produções ou reconhecimentos acadêmicos', tipo:'longa', dica:'Exemplos: resumos publicados, premiações, apresentações, artigos, materiais educativos ou participação em comissões…'}
  ]},
  { t:'Experiências profissionais', d:'Estágios anteriores e outras vivências.', campos:[
    {k:'exp_prof', t:'Descreva suas experiências profissionais e estágios anteriores', tipo:'longa', req:true, dica:'Empresa ou instituição, função, período, público atendido, atividades, responsabilidades e aprendizados. Se ainda não teve experiência, é só dizer.'},
    {k:'responsabilidade', t:'Conte uma experiência em que você assumiu responsabilidade e entregou um resultado', tipo:'longa', req:true, dica:'Pode ser em estágio, trabalho, voluntariado, empresa júnior, projeto acadêmico ou atividade extracurricular.'},
    {k:'contato_clinica', t:'Você já teve contato com atendimento em saúde ou rotinas de clínica?', tipo:'longa', dica:'Exemplos: recepção e acolhimento, prontuários, organização de agenda, avaliação nutricional, produção de materiais ou acompanhamento de pacientes. Descreva o contexto.'},
    {k:'exp_adicional', t:'Há alguma experiência adicional que considere importante para esta seleção?', tipo:'longa', dica:'Trabalho voluntário, empreendedorismo, atendimento ao público ou outras vivências transferíveis.'}
  ]},
  { t:'Habilidades técnicas e ferramentas', d:'Marque tudo o que você já usa com segurança.', campos:[
    {k:'habilidades', t:'Quais habilidades técnicas relacionadas à Nutrição você já desenvolveu?', tipo:'check', req:true, col:true, outro:true, ops:['Anamnese','Avaliação antropométrica (adipômetro)','Educação nutricional','Leitura e interpretação de exames','Utilização de bioimpedância','Utilização de calorimetria indireta']},
    {k:'ferramentas', t:'Quais ferramentas digitais você utiliza com segurança?', tipo:'check', req:true, col:true, outro:true, ops:['Google Docs','Google Planilhas','Google Apresentações','ChatGPT','Claude','Canva','Webdiet','Dietbox']},
    {k:'notebook', t:'Você possui notebook próprio disponível para as atividades do estágio?', tipo:'radio', req:true, col:true, ops:['Sim','Não']}
  ]},
  { t:'Objetivos e motivação', d:'Última etapa. Capriche.', campos:[
    {k:'objetivos', t:'Quais são seus objetivos profissionais para os próximos anos?', tipo:'longa', req:true},
    {k:'porque', t:'Por que você deseja estagiar na Sensium Clinic?', tipo:'longa', req:true}
  ]}
];
