import { projects, skills, technologies } from './portfolio.js?rev=ai050';
import { updateGithub } from './github-api.js?rev=ai050';
import { motion } from './animations.js';
import { navigation } from './navigation.js';

const $ = (selector) => document.querySelector(selector);
const [github, linkedin] = JSON.parse($('#person').textContent).sameAs;
const login = github.split('/').pop();
const icon = (name) => `<svg aria-hidden="true"><use href="assets/icons/sprite.svg#${name}"/></svg>`;
const external = 'target="_blank" rel="noopener noreferrer"';
const link = (url, title) =>
  url ? `<a href="${url}" ${external}>${title} ${icon('arrow-up-right')}</a>` : '';
const releases = (url, version) =>
  `<a href="${url}/releases" ${external} class="release" ${version ? '' : 'hidden'}>Releases · ${version || ''}</a>`;

function projectCard(p) {
  const image = 'assets/images/projects/' + (p.image || p.repo);
  const sizes =
    p.repo === 'NuvemGold'
      ? ''
      : `srcset="${image}-640.webp 640w, ${image}.webp ${p.imageWidth || 1050}w" sizes="(max-width: 45rem) 88vw, (max-width: 100rem) 43vw, 680px"`;
  const repo = p.repo && github + '/' + p.repo;
  return `<article class="card" data-reveal data-category="${p.category}" id="${p.id || p.repo || p.image}">
 <div class="cover"><img src="${image}.webp" ${sizes} alt="${p.alt}" width="960" height="540" loading="lazy"></div>
 <div class="tag">${[p.category, p.status].filter(Boolean).join(' / ')}${!repo && p.version ? ' · ' + p.version : ''}</div>
 <div class="card-head"><h3>${p.name}</h3>${repo ? `<div class="star">${icon('star')}<span>${p.stars}</span><span class="sr">estrelas</span></div>` : ''}</div>
 <p>${p.description}</p>
 <div class="tech">${p.tech.join(' · ')}${p.collaborator ? ` · Por Jonatha Maicon e <a href="${p.collaborator.url}" ${external}>${p.collaborator.name}</a>` : ''}</div>
 <div class="links">${link(p.prototype, 'Acessar protótipo')}${link(p.demo, 'Demonstração')}${link(repo, 'GitHub')}${link(p.video, 'Vídeo')}${repo ? releases(repo, p.version) : ''}</div></article>`;
}

function skillCard(s, featured = false) {
  const url = s.owner ? 'https://github.com/' + s.owner + '/' + s.repo : github + '/' + s.repo;
  const card = `<a href="${url}" ${external} class="card skill ${featured ? 'feature' : ''}" data-reveal>
 <div class="card-head">${icon(s.icon)}${icon('arrow-up-right')}</div>
 <h3>${s.name}</h3><p>${featured ? s.detail : s.description}</p>
 ${featured ? `<span class="tech">${s.format}</span>` : ''}
 <span class="by">${s.owner ? 'Por ' + s.owner : 'Por mim · Hobby experimental'}</span></a>`;
  return featured
    ? `<div id="${s.repo}">${card}<div class="links">${link(url + '#readme', 'Documentação')}${releases(url, s.version)}</div></div>`
    : card;
}

$('.projects').innerHTML = projects.map(projectCard).join('');
const recent = projects.find((p) => p.recent);
if (recent)
  $('.recent').innerHTML =
    `Atualização mais recente da seleção no GitHub · ${link(github + '/' + recent.repo, recent.name)}`;
for (const category of new Set(['Todos', ...projects.map((p) => p.category)])) {
  const button = document.createElement('button');
  button.textContent = category;
  button.setAttribute('aria-pressed', category === 'Todos');
  button.onclick = () => {
    $('.filters [aria-pressed=true]').setAttribute('aria-pressed', 'false');
    button.setAttribute('aria-pressed', 'true');
    for (const card of $('.projects').children)
      card.hidden = category !== 'Todos' && card.dataset.category !== category;
  };
  $('.filters').append(button);
}
$('.own').innerHTML = skills
  .filter((s) => !s.owner)
  .map((s) => skillCard(s, true))
  .join('');
$('.skills').innerHTML = skills.map((s) => skillCard(s)).join('');
$('.networks').innerHTML =
  link(github, icon('github') + 'GitHub') + link(linkedin, icon('linkedin') + 'LinkedIn');
$('.marquee ul').innerHTML = Object.entries(technologies)
  .map(([name, title]) => `<li>${icon(name)}${title}</li>`)
  .join('');
$('#year').textContent = new Date().getFullYear();

navigation();
motion();
updateGithub(login);
