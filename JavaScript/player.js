const player = document.querySelector('.player');
const audio = player.querySelector('audio');
const button = player.querySelector('button');
const seek = player.querySelector('input');
const [elapsed, total] = player.querySelectorAll('.times span');
const status = player.querySelector('[role=status]');
const start = 17;

function clock(seconds) {
  return Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');
}

function update() {
  const time = audio.currentTime;
  seek.value = time;
  seek.setAttribute('aria-valuetext', clock(time));
  elapsed.textContent = clock(time);
  player.style.setProperty('--played', (100 * time) / seek.max + '%');
  button.classList.toggle('playing', !audio.paused);
  button.setAttribute('aria-label', audio.paused ? 'Reproduzir música' : 'Pausar música');
}

function metadata() {
  if (audio.currentTime < start) audio.currentTime = start;
  seek.max = Math.ceil(audio.duration);
  total.textContent = clock(seek.max);
}

const gestures = new AbortController();
async function play() {
  try {
    await audio.play();
    gestures.abort();
  } catch (error) {
    if (error.name === 'NotAllowedError' && !gestures.signal.aborted) {
      document.addEventListener('click', unlock, { signal: gestures.signal });
      document.addEventListener('keydown', unlock, { signal: gestures.signal });
    } else if (error.name !== 'AbortError') {
      status.textContent = 'Não foi possível reproduzir a música.';
    }
  }
}
function unlock(event) {
  if (!player.contains(event.target) && (event.type === 'click' || event.key === 'Enter')) play();
}
button.onclick = () => {
  gestures.abort();
  status.textContent = '';
  if (audio.paused) play();
  else audio.pause();
};
seek.oninput = () => {
  audio.currentTime = Number(seek.value);
  update();
};
audio.onloadedmetadata = metadata;
if (audio.readyState) metadata();
audio.onplay = audio.onpause = audio.ontimeupdate = update;
audio.onended = () => {
  audio.currentTime = start;
  play();
};
player.hidden = false;
audio.currentTime = start;
update();
play();
