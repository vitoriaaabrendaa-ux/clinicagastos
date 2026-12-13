/* =========================================================
   perguntas-prof.js — formulário "Profissionais Parceiros"
   Usado pelo formulário público (profissionais.html) e pela
   aba Profissionais do Banco de talentos.
   col: true → coluna própria da tabela profissionais
   ========================================================= */
const PROF_OPS = ['Médico(a)','Personal trainer ou educador(a) físico(a)','Fisioterapeuta','Psicólogo(a)','Nutricionista','Outro'];

const SECOES_PROF = [
  { t:'Seus dados', d:'Para a gente saber quem é você e como falar com você.', campos:[
    {k:'nome', t:'Nome completo', tipo:'curta', req:true, col:true, ph:'Seu nome completo'},
    {k:'telefone', t:'WhatsApp', tipo:'tel', req:true, col:true, ph:'(85) 9 9999-9999'},
    {k:'email', t:'E-mail', tipo:'email', req:true, col:true, ph:'voce@email.com'},
    {k:'instagram', t:'Instagram (@)', tipo:'curta', req:true, col:true, ph:'@seuperfil'}
  ]},
  { t:'Sua atuação', d:'Conte sobre a sua profissão e como você atende hoje.', campos:[
    {k:'profissao', t:'Profissão', tipo:'radio', req:true, col:true, ops:PROF_OPS, outro:true, outroPh:'Se marcou "Outro", qual a sua profissão?'},
    {k:'especialidade', t:'Especialidade ou área de atuação', tipo:'curta', req:true, col:true},
    {k:'registro', t:'Número do registro profissional (CRM, CREF, CREFITO, CRP ou outro)', tipo:'curta', req:true, col:true, ph:'Ex: CRM-CE 12345'},
    {k:'local_atual', t:'Onde você atende hoje?', tipo:'longa', req:true, col:true, dica:'Se for em clínica ou consultório, informe o nome do local e/ou bairro.'},
    {k:'pacientes_semana', t:'Quantos pacientes ou alunos você atende por semana, em média?', tipo:'curta', req:true, col:true, ph:'Ex: 20'},
    {k:'valor_consulta', t:'Qual o valor da sua consulta?', tipo:'longa', req:true, col:true, dica:'Se trabalha com pacote ou plano de acompanhamento, conte como funciona e o valor.'}
  ]},
  { t:'Atendimento na Sensium', d:'Última etapa: quando e como você gostaria de atender com a gente.', campos:[
    {k:'modalidade', t:'Pretende atender somente na Sensium ou ter mais de um local de atendimento?', tipo:'radio', req:true, col:true, ops:['Somente na Sensium','Na Sensium e em outro local','Ainda não sei']},
    {k:'turnos', t:'Em quais turnos teria interesse em atender na clínica?', tipo:'check', req:true, col:true, ops:['Manhã','Tarde','Noite']},
    {k:'dias', t:'Em quais dias da semana teria interesse em atender na clínica?', tipo:'check', req:true, col:true, ops:['Segunda','Terça','Quarta','Quinta','Sexta','Sábado']}
  ]}
];
