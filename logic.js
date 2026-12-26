// European roulette: one zero, so every bet loses 1 in 37 of what is staked, on average.
export const WHEEL = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26], START = 1000;
const REDS = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
export const colour = (n) => (n === 0 ? 'green' : REDS.has(n) ? 'red' : 'black');
export const BETS = { red: ['Red', 1, (n) => REDS.has(n)], black: ['Black', 1, (n) => n > 0 && !REDS.has(n)], even: ['Even', 1, (n) => n > 0 && n % 2 === 0], odd: ['Odd', 1, (n) => n % 2 === 1], low: ['1 to 18', 1, (n) => n >= 1 && n <= 18], high: ['19 to 36', 1, (n) => n >= 19], d1: ['1st 12', 2, (n) => n >= 1 && n <= 12], d2: ['2nd 12', 2, (n) => n >= 13 && n <= 24], d3: ['3rd 12', 2, (n) => n >= 25], c1: ['Column 1', 2, (n) => n > 0 && n % 3 === 1], c2: ['Column 2', 2, (n) => n > 0 && n % 3 === 2], c3: ['Column 3', 2, (n) => n > 0 && n % 3 === 0] };
for (let i = 0; i <= 36; i++) BETS['n' + i] = [String(i), 35, (n) => n === i];
export const fresh = () => ({ chips: START, bets: {}, last: {}, staked: 0, returned: 0, spins: 0, history: [] });
export const onTable = (s) => Object.values(s.bets).reduce((a, b) => a + b, 0);
export function bet(s, id, n) { if (!BETS[id]) throw new Error('No such bet.'); if (!(Number.isInteger(n) && n > 0)) throw new Error('Pick a chip.'); if (n > s.chips) throw new Error('Not enough chips.'); return { ...s, chips: s.chips - n, bets: { ...s.bets, [id]: (s.bets[id] ?? 0) + n } }; }
export const clear = (s) => ({ ...s, chips: s.chips + onTable(s), bets: {} });
export function again(s) { let n = clear(s); for (const [id, v] of Object.entries(s.last)) n = bet(n, id, v); return n; }
export const spin = (rand = Math.random) => Math.floor(rand() * 37);
export function settle(s, n) { const stake = onTable(s); if (!stake) throw new Error('Place a bet first.'); let back = 0; const hit = []; for (const [id, v] of Object.entries(s.bets)) if (BETS[id][2](n)) { back += v * (BETS[id][1] + 1); hit.push(id); } return { state: { ...s, chips: s.chips + back, bets: {}, last: s.bets, staked: s.staked + stake, returned: s.returned + back, spins: s.spins + 1, history: [n, ...s.history].slice(0, 14) }, back, stake, hit }; }
// Play the same bet many times at once, to see where the money goes.
export function marathon(id, spins, rand = Math.random, stake = 10) { let c = 0; const line = [0]; const every = Math.max(1, Math.floor(spins / 200)); for (let i = 1; i <= spins; i++) { c += BETS[id][2](spin(rand)) ? stake * BETS[id][1] : -stake; if (i % every === 0) line.push(c); } return { end: c, line, expected: -(spins * stake) / 37 }; }
