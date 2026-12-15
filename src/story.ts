export const trails = [
  {
    title: 'The Last Watch',
    code: '1526',
    pair: ['slate', 'wire'],
    note: 'Two December days open the safe. First, the last day anyone wrote on the slate. Then the day the relief ship found the station empty.',
    hint: 'The slate is by the bed. The telegram is on the west writing desk.',
    motive: 'It was the eleven days between those dates that Father could never bear to think about.',
  },
  {
    title: 'The Broken Rail',
    code: '1110',
    pair: ['photo', 'chart'],
    note: 'Count the coats left behind. Follow that single figure with the height, in feet, of the missing buoy above the sea.',
    hint: 'Read the back of the portrait above the sleeping room trunk. Then look for the survey on the west wall.',
    motive: 'Father used to measure a wave against the height of every building we passed.',
  },
  {
    title: 'The Relief Party',
    code: '0408',
    pair: ['wire', 'report'],
    note: 'First, how many men stayed to relight the station, including Moore? Then the day in January the report was signed. Two digits each.',
    hint: 'Read the west desk telegram and the report on the east dresser.',
    motive: 'For years Father dreamed of a ship that left him behind.',
  },
] as const;
export type Find =
  'book' | 'wire' | 'slate' | 'report' | 'photo' | 'chart' | 'safe' | 'record' | 'door' | 'clock';
export const names: Record<Find, string> = {
  book: 'Watch book',
  wire: 'Relief telegram',
  slate: 'Weather slate',
  photo: 'Keepers’ portrait',
  report: 'Inquiry report',
  chart: 'Landing survey',
  safe: 'Iron safe',
  record: 'Gramophone',
  door: 'Front door',
  clock: 'Station clock',
};
export const files: Partial<Record<Find, { tag: string; title: string; plate?: number; body: string }>> = {
  wire: {
    tag: 'Ship’s wire  /  Reconstruction',
    title: 'Hesperus',
    plate: 2,
    body: '<p>26 December 1900. Our calls from the ship went unanswered. Moore went ashore and found the station deserted.</p><p>Moore returned to tend the lamp. Three men volunteered to remain with him — MacDonald, Lamont and Campbell.</p>',
  },
  slate: {
    tag: 'Station records  /  Copy',
    title: 'The last reading',
    body: '<p>The bound log ends on 13 December. Two more days of work are still in chalk.</p><p class="chalk">15 Dec. 1900 &nbsp; / &nbsp; 9 a.m.<br>Wind, pressure, temperature<br>Light extinguished this morning</p><p>The readings were never copied into the book. By midnight a passing ship could see no light.</p>',
  },
  report: {
    tag: 'Northern Lighthouse Board  /  Abstract',
    title: 'The inquiry',
    plate: 1,
    body: '<p>The lamp was clean and ready. The kitchen had been put in order. With the sea breaking so high, a wave may have taken the men while they secured the west moorings.</p><p>This was the superintendent’s theory. There were no witnesses.</p><p class="signed">Robert Muirhead &nbsp;·&nbsp; 8 January 1901</p>',
  },
  photo: {
    tag: 'Wardrobe inventory  /  Reconstruction',
    title: 'On the reverse',
    plate: 0,
    body: '<p>Ducat’s waterproof and Marshall’s oilskins were gone. McArthur’s usual coat still hung inside the station.</p><p>Three men missing. One coat on its peg.</p><p class="signed">From Moore’s account, 28 December 1900</p>',
  },
  chart: {
    tag: 'West landing  /  Survey notes',
    title: 'Above the water',
    plate: 3,
    body: '<p>At the east landing the coils of rope lay undisturbed. At the west, the box of mooring gear was gone and iron railings had been torn loose.</p><p>The life buoy had hung 110 feet above sea level. Scraps of its canvas still clung to the lashings.</p>',
  },
  clock: {
    tag: 'Hall  /  Mantel clock',
    title: 'No time of death',
    body: '<p>Moore found the station clock stopped. No one can tell me when it stopped, or why.</p><p>The one in this house has no spring. I heard it strike as I came in.</p>',
  },
};
export const endings = [
  {
    name: 'The fourth keeper',
    choice: 'Sign the watch book',
    line: 'I signed the wet line. The ink dried before I lifted the nib. Outside, a boat pulled away from the rocks. I could see myself standing in the stern.',
    epilogue: 'There is still someone here to keep the light.',
  },
  {
    name: 'A blank line',
    choice: 'Burn the loose page',
    line: 'For a moment the paper burned the colour of the sea. My name survived on the page beneath it, pressed there by the weight of his hand.',
    epilogue: 'The next morning a blank envelope arrived at my lodgings. It was breathing.',
  },
  {
    name: 'The witness',
    choice: 'File the evidence with the inquiry',
    line: 'I sent the record of the relief party and kept the shellac disc. There were three men missing and four who took their place. My father had made a ghost out of the difference.',
    epilogue:
      'I left before dawn. For the first time in twenty-four years I could remember his voice without the sea behind it.',
  },
];
export const archive =
  '<a href="https://www.nlb.org.uk/history/flannan-isles/" target="_blank" rel="noopener">Read the original inquiry ↗</a>';
export const fiction =
  'The 1924 story, house and images are fictional. The 1900 evidence is adapted from the Northern Lighthouse Board’s public records.';
export const plate = (i: number) =>
  '<div aria-hidden="true" class="plate" style="background-position:' +
  (i % 2) * 100 +
  '% ' +
  Math.floor(i / 2) * 100 +
  '%"></div>';
