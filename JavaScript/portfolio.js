// Curadoria local. A API só complementa itens desta seleção.
export const excluded = ['aiwrapped'];
export function allowed(name) {
  return (
    typeof name === 'string' &&
    !excluded.some((key) =>
      name
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '')
        .includes(key),
    )
  );
}

export const projects = [
  {
    name: 'AI Empire',
    image: 'game',
    alt: 'Menu do AI Empire em uma garagem ilustrada em pixel art',
    category: 'Jogos',
    status: 'Demo',
    version: 'v0.4.0',
    description:
      'Um simulador de gestão em que você começa numa garagem e constrói uma empresa de inteligência artificial.',
    tech: ['JavaScript', 'CSS', 'Vercel'],
    demo: 'https://ai-empire-liart.vercel.app/',
  },
  {
    name: 'HabitFlow',
    repo: 'HabitFlow',
    alt: 'Capa do HabitFlow com calendário e painel de hábitos',
    category: 'Web',
    status: 'Protótipo acadêmico',
    description:
      'Uma rotina diferente para cada dia. O protótipo mostra como alternar entre hábitos leves, normais e intensos usando só HTML e CSS.',
    tech: ['HTML', 'CSS'],
    stars: 1,
    demo: 'https://jhontropinha.github.io/HabitFlow/',
    video: 'https://github.com/user-attachments/assets/5905b6c8-92d3-4bc7-a0f8-9482615072d0',
  },
  {
    name: 'TheXerex',
    recent: true,
    repo: 'TheXerex',
    alt: 'Capa do mod com uma silhueta na floresta vermelha',
    category: 'Jogos',
    status: 'Publicado',
    version: 'v2.0.0',
    description:
      'Mod de terror psicológico para Minecraft. A escuridão, o isolamento e as escolhas de cada jogador influenciam as aparições.',
    tech: ['Java', 'JavaScript', 'Python', 'Forge'],
    stars: 1,
  },
  {
    name: 'Partido Missão',
    repo: 'Partido-Missao',
    alt: 'Capa do trabalho acadêmico sobre o MBL e o Partido Missão',
    category: 'Web',
    status: 'Trabalho acadêmico',
    description:
      'Site educativo sobre a história do MBL e a criação do Partido Missão. Organizei o conteúdo e as fontes em páginas temáticas. Projeto não oficial.',
    tech: ['HTML', 'CSS'],
    stars: 0,
    video: 'https://github.com/user-attachments/assets/21a798e2-f7ee-4819-a7a2-7f9244463133',
  },
  {
    name: 'Reconecta IA',
    image: 'reconecta-ia',
    imageWidth: 1280,
    alt: 'Reconecta IA com as telas de entrada e de doação de equipamentos em dois celulares',
    category: 'UX/UI',
    status: 'Protótipo',
    description:
      'O protótipo aproxima quem tem equipamentos sem uso de instituições e comunidades que precisam deles. A proposta une sustentabilidade e inclusão digital.',
    tech: ['Figma'],
    collaborator: { name: 'Luiz Braga', url: 'https://github.com/LuizBraga321' },
    prototype: 'https://name-pants-68202641.figma.site/',
  },
  {
    name: 'NuvemGold',
    repo: 'NuvemGold',
    alt: 'Logotipo do catálogo NuvemGold',
    category: 'Web',
    status: 'Catálogo de jogos',
    description:
      'Uma forma de descobrir jogos de PC, pesquisar títulos e conferir imagens e requisitos de sistema em um só lugar.',
    tech: ['JavaScript', 'HTML', 'CSS'],
    stars: 0,
  },
].filter((item) => allowed(item.name) && (!item.repo || allowed(item.repo)));

export const skills = [
  {
    name: 'UI Optical Precision',
    icon: 'scan-line',
    repo: 'Ui-Optical-Precision',
    version: 'v1.0.0',
    description:
      'Orienta o agente a conferir o alinhamento óptico, o espaçamento e a consistência visual da interface.',
    detail:
      'Desenvolvo esta skill como hobby para aprender a criar instruções para agentes de IA. Ela ajuda a investigar por que um ícone parece fora do centro mesmo quando o CSS está alinhado. O agente compara a geometria do botão com a interface renderizada.',
    format: 'Agent Skills · Codex · SKILL.md',
  },
  {
    name: 'Ponytail',
    icon: 'layers',
    owner: 'DietrichGebert',
    repo: 'ponytail',
    description:
      'Ajuda a escolher a solução mais simples que atende à tarefa, evitando código redundante e dependências desnecessárias.',
  },
  {
    name: 'Bug Hunter',
    icon: 'bug',
    owner: 'elementalsouls',
    repo: 'Claude-BugHunter',
    description:
      'Orienta a investigação de falhas de segurança, a validação das evidências e os testes de regressão após a correção.',
  },
];
export const technologies = {
  html5: 'HTML',
  css: 'CSS',
  javascript: 'JavaScript',
  openjdk: 'Java',
  python: 'Python',
  git: 'Git',
  github: 'GitHub',
  vercel: 'Vercel',
  claude: 'Claude',
};
