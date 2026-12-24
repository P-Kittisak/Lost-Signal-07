/** The three of chapter 1, each in the state in which it is still unsolved. */
export const FIRST: [string, string, number, string, object][] = [
  ['power', 'medbay', 631, 'panel', { chapter: 1, flags: {}, items: [], done: ['intro', 'panel-help'] }], ['code', 'corridor', 1082, 'codeDoor', { chapter: 1, flags: { power: 'scan' }, done: ['intro', 'h3', 'tried-code'] }],
  ['valves', 'life', 492, 'valves', { chapter: 1, flags: { power: 'scan', codeSolved: true }, done: ['intro', 'h3', 'file-ask', 'valves-help', 'tried-code'] }],
];
/** Where every puzzle of chapters 2 to 5 stands, and a game in which all of them can be opened. */
export const BASE = { chapter: 5, room: 'galley', x: 330, flags: { power: 'scan', codeSolved: true, valvesSolved: true, 'mem-tham': true, 'mem-ilse': true, 'mem-noor': true, 'mem-dom': true }, items: ['card', 'card1', 'card2', 'card3'], evidence: ['band'], done: ['galley-in', 'c5-start', 'intro', 'lab-in', 'reactor-in', 'saw-glass', 'saw-tham', 'printer-in', 'h15', 'deck-in', 'h16', 'tried-seats', 'tried-doses', 'tried-bands', 'tried-order', 'tried-rods', 'tried-bodies', 'tried-lamps', 'tried-wave', 'tried-palm', 'mt2'] };
export const PUZZLES: [string, string, number, string][] = [
  ['seats', 'galley', 330, 'table'], ['doses', 'galley', 508, 'pills'], ['bands', 'galley', 604, 'headset'], ['palm', 'hall', 846, 'door5'], ['order', 'lab', 636, 'core'],
  ['rods', 'reactor', 566, 'rods'], ['bodies', 'printer', 290, 'drawers'], ['lamps', 'deck', 440, 'lampDesk'], ['wave', 'command', 530, 'console'],
];
