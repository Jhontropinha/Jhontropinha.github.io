import { projects, skills, allowed } from './portfolio.js?rev=ai050';

const selected = [...projects, ...skills.filter((s) => !s.owner)].filter((item) => item.repo);
const count = (value) => Number.isSafeInteger(value) && value >= 0;
const hour = 3600000;

// O navegador pode bloquear o armazenamento. Nesse caso a página ainda usa os dados locais.
function read(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}
function save(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    return;
  }
}

async function request(path, select) {
  const key = 'jm:' + path;
  const cached = read(key);
  if (Date.now() < cached?.until || Date.now() < read('jm:retry')) return cached?.data;
  try {
    const response = await fetch('https://api.github.com/' + path, {
      signal: AbortSignal.timeout(6000),
      credentials: 'omit',
    });
    if (response.status === 403 || response.status === 429) save('jm:retry', Date.now() + hour);
    if (!response.ok) return cached?.data;
    const data = select(await response.json());
    if (data != null) save(key, { data, until: Date.now() + 6 * hour });
    return data;
  } catch {
    return cached?.data;
  }
}

export async function updateGithub(login) {
  const user = 'users/' + login;
  const [profile, repos] = await Promise.all([
    request(user, (p) =>
      p.login === login ? { public_repos: p.public_repos, followers: p.followers } : null,
    ),
    request(user + '/repos?sort=pushed&per_page=100', (list) =>
      list
        .filter(
          (r) =>
            r.owner.login === login && allowed(r.name) && selected.some((item) => item.repo === r.name),
        )
        .map((r) => ({ name: r.name, stars: r.stargazers_count, language: r.language })),
    ),
  ]);
  if (count(profile?.public_repos)) document.querySelector('#repos').textContent = profile.public_repos;
  if (count(profile?.followers)) document.querySelector('#followers').textContent = profile.followers;
  if (!Array.isArray(repos)) return;
  let latest;
  for (const repo of repos) {
    const item = selected.find((p) => p.repo === repo?.name);
    if (!item || !allowed(item.repo)) continue;
    const card = document.getElementById(item.repo);
    if (!card) continue;
    const stars = card.querySelector('.star span');
    if (stars && count(repo.stars)) stars.textContent = repo.stars;
    if (item.tech) {
      if (!latest) {
        latest = item;
        const link = document.querySelector('.recent a');
        if (link) {
          link.textContent = item.name + ' ↗';
          link.href = 'https://github.com/' + login + '/' + item.repo;
        }
      }
      if (item.tech.includes(repo.language))
        card.querySelector('.tech').textContent = [
          repo.language,
          ...item.tech.filter((t) => t !== repo.language),
        ].join(' · ');
    }
    const tags = await request('repos/' + login + '/' + item.repo + '/releases?per_page=1', (list) =>
      list.map((r) => r.tag_name),
    );
    if (Array.isArray(tags) && typeof tags[0] === 'string' && allowed(tags[0])) {
      const link = card.querySelector('.release');
      link.hidden = false;
      link.textContent = 'Releases · ' + tags[0].slice(0, 32);
    }
  }
}
