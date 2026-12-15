import './style.css';
import { titleWeather } from './weather';
import { trails, archive, endings, fiction, files, names, plate, type Find } from './story';
import { Sound } from './sound';
import type { explore } from './explore';

// Resolve these against the page. The production CSS sits in a subdirectory.
for (const name of ['paper', 'plates', 'night']) {
  const file = new URL('./art/' + name + '.jpg', document.baseURI);
  document.body.style.setProperty('--' + name, 'url("' + file.href + '")');
}
titleWeather();
const el = (id: string) => document.getElementById(id)!;
let trail = 0;
function select(i: number) {
  trail = (i + 3) % 3;
  el('trail-no').textContent = 'Trail 0' + (trail + 1) + ' / 03';
  el('trail-title').textContent = trails[trail]!.title;
}
select(0);
el('prev').onclick = () => select(trail - 1);
el('next').onclick = () => select(trail + 1);

const sound = new Sound();
const game = el('game');
const intro = el('cover');
const modal = el('modal') as HTMLDialogElement;
const sheet = el('sheet');
let engine: Awaited<ReturnType<typeof explore>> | undefined;
let playing = false,
  busy = false,
  finished = false;
let captured = false,
  fallbackLook = false;

// Pointer lock needs a user gesture. Reading a document always frees the cursor.
async function captureMouse() {
  if (game.hidden || modal.open || !matchMedia('(pointer: fine)').matches || document.pointerLockElement)
    return;
  try {
    await game.requestPointerLock();
  } catch {
    // Sandboxed embeds may only permit movement inside the frame.
    fallbackLook = !game.hidden && !modal.open;
  }
}
function releaseMouse() {
  fallbackLook = captured = false;
  if (document.pointerLockElement === game) document.exitPointerLock();
}
document.addEventListener('pointerlockchange', () => {
  const wasCaptured = captured;
  captured = document.pointerLockElement === game;
  if (captured && (game.hidden || modal.open)) releaseMouse();
  else if (wasCaptured && !captured && playing && !modal.open) pause();
});
let seen = new Set<Find>();
let digits = [0, 0, 0, 0],
  selected = 0;
let memory = 0,
  clearText = 0;
let afterClose: (() => void) | undefined;
let type = '';
const currentTrail = () => trails[trail]!;
const pairRead = () => currentTrail().pair.every((id) => seen.has(id));
const found = () => seen.has('book') && pairRead();

function say(text: string, duration = 5100) {
  clearTimeout(clearText);
  el('caption').textContent = text;
  clearText = window.setTimeout(() => (el('caption').textContent = ''), duration);
}

function leads(): Find[] {
  if (!seen.has('book')) return ['book'];
  if (!pairRead()) return currentTrail().pair.filter((id) => !seen.has(id));
  if (!seen.has('safe')) return ['safe'];
  if (!seen.has('record')) return ['record'];
  return ['book'];
}
const where: Record<Find, string> = {
  book: 'Watch room · main desk',
  wire: 'Chart room · writing desk',
  chart: 'Chart room · west wall',
  safe: 'Watch room · beside the front door',
  report: 'Sleeping room · dresser',
  photo: 'Sleeping room · above the trunk',
  slate: 'Sleeping room · bedside table',
  record: 'Chart room · opposite the window',
  door: 'Watch room',
  clock: 'Watch room · over the fire',
};
function prompt() {
  if (!seen.has('book')) return 'Open the watch book on the desk under the window.';
  if (!pairRead()) {
    const pending = leads();
    if (pending.length === 1) return names[pending[0]!] + ' — ' + where[pending[0]!] + '.';
    return currentTrail().hint;
  }
  if (!seen.has('safe')) return 'Try the iron safe beside the front door. The notebook has my evidence.';
  if (!seen.has('record')) return 'Play the disc on the gramophone in the chart room.';
  return 'Go back to the watch book. Decide what belongs on the fourth line.';
}
const button = (id: string, text: string, cls = 'line') =>
  '<button class="' + cls + '" id="' + id + '">' + text + '</button>';
const action = (id: string, fn: () => void) => {
  el(id).onclick = fn;
};
const recordArt = '<div class="disc" aria-hidden="true"><i>IV</i></div>';
function display(mode: string, tag: string, title: string, html: string, style = '', then?: () => void) {
  releaseMouse();
  clearInterval(memory);
  type = mode;
  afterClose = then;
  engine?.stop();
  modal.className = style;
  sheet.innerHTML =
    (mode === 'end' ? '' : '<button id="close" aria-label="Close">×</button>') +
    '<div class="micro overline">' +
    tag +
    '</div><h2 id="heading">' +
    title +
    '</h2>' +
    html;
  if (mode !== 'end') action('close', closeSheet);
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
}
function closeSheet() {
  if (!modal.open || finished) return;
  clearInterval(memory);
  modal.close();
  type = '';
  engine?.stop();
  const fn = afterClose;
  afterClose = undefined;
  fn?.();
  if (playing) void captureMouse();
}
modal.oncancel = (e) => {
  e.preventDefault();
  closeSheet();
};
modal.onclick = (e) => {
  if (e.target === modal) {
    const rect = modal.getBoundingClientRect();
    if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom)
      closeSheet();
  }
};
const controls = () =>
  matchMedia('(pointer:coarse)').matches
    ? 'Use the left thumbstick to walk. Drag to look around. Tap a glint to approach it. The book icon opens your notebook.'
    : 'Walk with WASD or the arrow keys. Move the mouse to look around. Aim at a glint and click or press E to investigate. N opens the notebook, F toggles the torch and M toggles sound. Tab frees the cursor. Click the room to look around again. Esc pauses.';
action('file', () => {
  display(
    'file',
    'Public detective &nbsp; / &nbsp; Case 15',
    'The Flannan file',
    plate(1) +
      '<p>December 1900. James Ducat, Thomas Marshall and Donald McArthur disappear from a lighthouse off the Scottish coast. Their bodies are never found.</p>' +
      '<p>Twenty-four years later, you are Detective Nell Shaw. Your father spent half his life collecting the inquiry papers. Three weeks after his funeral, a letter in his hand brings you to his house on the island.</p>' +
      '<p class="signed">“Nell, whatever you hear, leave the last line blank.”</p>' +
      '<p class="fine">' +
      controls() +
      ' Choose a trail on the title screen to change the evidence and combination.</p>' +
      '<p class="fine">' +
      fiction +
      ' ' +
      archive +
      '</p>' +
      button('done', 'Return to the house'),
  );
  action('done', closeSheet);
});
function home() {
  finished = false;
  playing = false;
  game.hidden = true;
  intro.hidden = false;
  afterClose = undefined;
  closeSheet();
  sound.enter(false);
  say('');
  document.body.classList.remove('playing');
  select(trail);
}
function pause() {
  display(
    'pause',
    'Investigation suspended',
    currentTrail().title,
    '<p>' +
      controls() +
      '</p><p class="signed">' +
      prompt() +
      '</p>' +
      button('continue', 'Keep investigating') +
      button('leave', 'End this investigation'),
    'night',
  );
  action('continue', closeSheet);
  action('leave', home);
}
action('pause', pause);
function walk(id: Find) {
  afterClose = undefined;
  closeSheet();
  el('journal').blur();
  say('');
  engine?.walk(id);
}
function notes() {
  const required = currentTrail().pair;
  const ids = new Set<Find>([...leads(), ...required, ...seen]);
  const rows = [...ids]
    .filter((id) => seen.has(id) || leads().includes(id))
    .map((id) => {
      const goal = leads().includes(id);
      return (
        '<div class="row"><div><strong>' +
        names[id] +
        '</strong><small>' +
        where[id] +
        '</small></div>' +
        (seen.has(id) && files[id] ? button('read-' + id, 'Read', 'read') : '') +
        (goal ? button('walk-' + id, 'Walk there →', 'read') : '') +
        '</div>'
      );
    })
    .join('');
  display(
    'notes',
    'N. Shaw &nbsp; / &nbsp; Field notes',
    currentTrail().title,
    '<p>' +
      prompt() +
      '</p>' +
      (seen.has('book') && !seen.has('safe') ? '<p class="signed">' + currentTrail().note + '</p>' : '') +
      rows +
      (seen.has('record')
        ? '<p class="signed">I heard four knocks. Who came ashore after the three disappeared?</p>'
        : '') +
      button('done', 'Close notebook'),
  );
  for (const id of ids) {
    if (el('read-' + id)) action('read-' + id, () => evidence(id, true));
    if (el('walk-' + id)) action('walk-' + id, () => walk(id));
  }
  action('done', closeSheet);
}
action('journal', notes);
function evidence(id: Find, review = false) {
  const file = files[id]!;
  const fresh = !seen.has(id);
  seen.add(id);
  display(
    'evidence',
    file.tag,
    file.title,
    (file.plate === undefined ? '' : plate(file.plate)) +
      file.body +
      button('done', review ? 'Back to notebook' : fresh ? 'Note the evidence' : 'Put back'),
    '',
    () => {
      if (fresh && id === 'clock') sound.haunt();
      if (fresh) say(prompt());
    },
  );
  action('done', review ? notes : closeSheet);
}
function book() {
  if (seen.has('record')) {
    const reveal = seen.has('wire');
    display(
      'decision',
      '15 December 1924 &nbsp; / &nbsp; 11.59 p.m.',
      'The fourth line',
      '<p>The watch book is wet. Water gathers on the last line, where my name should be. The pen rolls towards me.</p>' +
        '<p class="signed">“Nell, whatever you hear, leave the last line blank.”</p>' +
        endings
          .slice(0, 2)
          .map((out, i) => button('end' + i, out.choice))
          .join('') +
        (reveal
          ? button('end2', 'Account for the four knocks')
          : button('telegram', 'Look for the relief telegram')),
    );
    for (let i = 0; i < 2; i++) action('end' + i, () => end(i));
    if (reveal) action('end2', deduce);
    else action('telegram', () => walk('wire'));
    return;
  }
  seen.add('book');
  display(
    'book',
    '15 December 1924 &nbsp; / &nbsp; Watch room',
    'A name in wet ink',
    '<p>Ducat. Marshall. McArthur. The three keepers who vanished here twenty-four years ago. A fourth entry is dated tonight. I know the handwriting.</p>' +
      '<p class="signed signature">Eleanor Shaw &nbsp;·&nbsp; Midnight</p>' +
      '<p>On every report I sign myself Detective Nell Shaw. Only Father called me Eleanor. I buried him three weeks ago. Under the blotter lies a strip of paper from his notebook.</p>' +
      '<blockquote>' +
      currentTrail().note +
      '</blockquote>' +
      button('done', 'Copy into notebook'),
    '',
    () => say(prompt(), 6800),
  );
  action('done', closeSheet);
}
function deduce() {
  display(
    'deduce',
    'N. Shaw &nbsp; / &nbsp; Reconstruction',
    'Four knocks',
    '<p>The sleeve said to count the men who stayed after the disappearance. The ship’s wire names them. Who kept the next watch?</p>' +
      button('wrong1', 'Ducat, Marshall, McArthur and my father') +
      button('right', 'Moore, MacDonald, Lamont and Campbell') +
      button('wrong2', 'The captain and three volunteers') +
      '<p class="fine" id="correction" role="status"></p>' +
      button('wireAgain', 'Read the wire again'),
  );
  action('right', () => end(2));
  action('wireAgain', () => evidence('wire'));
  for (const id of ['wrong1', 'wrong2'])
    action(id, () => {
      el('correction').textContent =
        'That leaves the relieving keeper out of the story. Check the ship’s wire.';
      sound.click();
    });
}
function end(i: number) {
  const e = endings[i]!;
  finished = true;
  sound.enter(false);
  sound.tone(146, 3, 0.08);
  display(
    'end',
    'Ending 0' + (i + 1) + ' / 03 &nbsp; · &nbsp; ' + currentTrail().title,
    e.name,
    '<p>' +
      e.line +
      '</p><p class="signed">' +
      e.epilogue +
      '</p>' +
      '<p class="fine">' +
      fiction +
      ' ' +
      archive +
      '</p>' +
      button('another', 'Take another trail') +
      button('done', 'Return to title'),
    'night',
  );
  action('another', () => {
    home();
    select(trail + 1);
    void begin();
  });
  action('done', home);
}

function safe() {
  if (seen.has('safe')) {
    say(prompt());
    return;
  }
  if (!found()) {
    display(
      'locked',
      'Iron safe',
      'Four brass wheels',
      '<p>A worn brass plate bears my father’s initials. I need his instructions and both pieces of evidence.</p><p class="signed">' +
        prompt() +
        '</p>' +
        button('notes', 'Open notebook'),
    );
    action('notes', notes);
    return;
  }
  const wheels = digits
    .map(
      (n, i) =>
        '<div class="column">' +
        '<button aria-label="Increase digit ' +
        (i + 1) +
        '" id="up' +
        i +
        '">⌃</button>' +
        '<button class="number" id="dial' +
        i +
        '" aria-label="Digit ' +
        (i + 1) +
        '">' +
        n +
        '</button>' +
        '<button aria-label="Decrease digit ' +
        (i + 1) +
        '" id="down' +
        i +
        '">⌄</button></div>',
    )
    .join('');
  display(
    'safe',
    'Shaw & Sons &nbsp; / &nbsp; No. 741',
    'The iron safe',
    '<p class="riddle">' +
      currentTrail().note +
      '</p><div id="wheels">' +
      wheels +
      '</div><p id="response" class="fine" aria-live="polite">Turn the wheels or type four digits.</p>' +
      button('turn', 'Pull the handle', 'primary') +
      button('notes', 'Check notebook'),
    'night lock',
  );
  action('notes', notes);
  selected = 0;
  digits.forEach((_, i) => {
    action('up' + i, () => setWheel(i, digits[i]! + 1));
    action('dial' + i, () => setWheel(i, digits[i]! + 1));
    action('down' + i, () => setWheel(i, digits[i]! - 1));
  });
  action('turn', () => {
    if (digits.join('') !== currentTrail().code) {
      sound.tone(78, 0.42, 0.19);
      el('response').textContent = 'The bolts hold. Check the order of the numbers.';
      selected = 0;
      return;
    }
    sound.unlock();
    seen.add('safe');
    display(
      'disc',
      'Inside the safe',
      'A shellac disc',
      recordArt +
        '<p>' +
        currentTrail().motive +
        '</p><p>In his last winter he took to making records of empty rooms. This one has my name on it.</p><p class="signed">“Play at the far end of the chart room.”</p>' +
        button('done', 'Take the disc'),
      '',
      () => {
        say('Those footsteps. I’m standing still.', 3700);
        sound.haunt(engine?.tracks);
      },
    );
    action('done', closeSheet);
  });
}
function setWheel(i: number, n: number) {
  digits[i] = (n + 10) % 10;
  el('dial' + i).textContent = String(digits[i]);
  selected = i;
  sound.click();
  el('response').textContent = '';
  el('dial' + i).focus();
}
function record() {
  if (!seen.has('safe')) {
    say('There’s no record on the turntable. ' + prompt());
    return;
  }
  display(
    'record',
    'Sound archive &nbsp; / &nbsp; Side B',
    'The empty room',
    recordArt +
      '<div id="knocks" aria-live="polite"></div><p class="signed" id="transcript">A new needle. The window rattles in its frame.</p>' +
      button('play', 'Lower the needle'),
  );
  action('play', () => {
    sound.play();
    el('play').hidden = true;
    sheet.querySelector('.disc')!.classList.add('spin');
    el('transcript').textContent = 'A knock. Then another.';
    let count = 0;
    memory = window.setInterval(() => {
      if (count++ < 4) {
        el('knocks').textContent = 'Ⅰ  '.repeat(count);
        return;
      }
      clearInterval(memory);
      seen.add('record');
      sheet.querySelector('.disc')!.classList.remove('spin');
      el('transcript').textContent =
        'Four knocks. A pencil mark on the sleeve catches the light. “Nell, count the men who stayed. Those were the ones I could hear.”';
      el('play').hidden = false;
      el('play').textContent = 'Lift the needle';
      action('play', closeSheet);
      afterClose = () => say(prompt(), 5700);
    }, 865);
  });
}
function inspect(id: Find) {
  if (modal.open || !playing) return;
  sound.click();
  if (files[id]) evidence(id);
  else if (id === 'book') book();
  else if (id === 'safe') safe();
  else if (id === 'record') record();
  else say('Salt has sealed the latch. ' + prompt());
}

window.addEventListener('keydown', (e) => {
  if (!playing || busy || e.altKey || e.ctrlKey || e.metaKey) return;
  const key = e.key.toLowerCase();
  if (!modal.open && !e.repeat) {
    if (key === 'tab') {
      releaseMouse();
      say('Click the room to look around again.', 3000);
    }
    if (key === 'm') el('sound').click();
  }
  if (type === 'safe') {
    if (/^\d$/.test(e.key)) {
      setWheel(selected, Number(e.key));
      selected = (selected + 1) % 4;
      return;
    }
    if (e.key === 'Backspace') {
      setWheel((selected + 3) % 4, 0);
      return;
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      el('turn').click();
      return;
    }
  }
  if (e.repeat) return;
  if (key === 'n') {
    if (type === 'notes') closeSheet();
    else if (!modal.open) notes();
  }
  if (e.key === 'Escape' && !modal.open) {
    e.preventDefault();
    pause();
  }
});
game.addEventListener('pointerdown', (event) => {
  if (
    playing &&
    !modal.open &&
    event.button === 0 &&
    event.pointerType === 'mouse' &&
    !(event.target as Element).closest('button')
  )
    void captureMouse();
});

// Prepare the room behind the title screen. Audio and pointer lock
// both need the player's click on "Enter the house".
async function prepareHouse() {
  const { explore } = await import('./explore');
  return explore({
    visit: () => sound.tone(69, 2, 0.14),
    active: () => playing,
    frozen: () => modal.open,
    mouseLook: () => captured || fallbackLook,
    open: inspect,
    seen: (id) => seen.has(id),
    current: (id) => leads().includes(id),
    safe: () => seen.has('safe'),
    listening: () => type === 'record' && !!el('play').hidden,
    foot: () => sound.foot(),
    ambient: (walk, x, z, yaw) => sound.ambient(walk, x, z, yaw),
  });
}

let prepared: ReturnType<typeof prepareHouse> | undefined = prepareHouse();
void prepared.catch(() => {
  prepared = undefined;
});

async function begin() {
  if (busy || playing) return;
  busy = true;
  const start = el('enter') as HTMLButtonElement;
  start.disabled = true;
  game.hidden = false;
  el('load').textContent = 'Opening the house…';
  sound.enter(true);
  void captureMouse();
  try {
    engine ??= await (prepared ?? prepareHouse());
    seen = new Set();
    digits = [0, 0, 0, 0];
    finished = false;
    engine.reset();
    playing = true;
    document.body.classList.add('playing');
    intro.hidden = true;
    el('load').textContent = '';
    say('The book under the window. Someone’s left it open for me.');
  } catch (error) {
    console.error(error);
    game.hidden = true;
    releaseMouse();
    sound.enter(false);
    el('load').textContent =
      'The house could not load. Check your connection and enable WebGL 2, then try again.';
    prepared = undefined;
  } finally {
    busy = false;
    start.disabled = false;
  }
}
action('enter', () => void begin());
