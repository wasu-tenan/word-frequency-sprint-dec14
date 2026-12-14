// Top-10 word frequency, built for speed.
//
// The input is lowercase ASCII words (a-z) separated by whitespace, and
// no other byte occurs, so a byte is a letter exactly when it is > 96.
// One pass over the raw bytes counts every word in a custom
// open-addressing hash table:
//
//   table[slot * 4 + 0]  offset of the word's first occurrence
//   table[slot * 4 + 1]  word length
//   table[slot * 4 + 2]  count (0 marks an empty slot)
//   table[slot * 4 + 3]  key: the first six letters packed five bits
//                        each (exact for words up to six letters), then
//                        rolled into a hash by any further letters
//
// Identity is always exact: short words compare by their packed key,
// longer words by key, length, and then every remaining byte, so hash
// collisions can never merge two different words. A separate list of
// occupied slots lets the final scan touch only distinct words, and
// only words that can reach the top ten are ever turned into strings.

import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const inputDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

// The input directory holds exactly one test file, named <id>.in.
let inputName = '';
for (const name of readdirSync(inputDir)) {
  if (name.endsWith('.in')) {
    inputName = name;
    break;
  }
}

const buf = readFileSync(inputDir + '/' + inputName);
const n = buf.length;

// Sized from the input length; grows if distinct words ever fill it.
let size = 1024;
while (size < n / 6 && size < 262144) size <<= 1;
let mask = size - 1;
let table = new Int32Array(size * 4);
let occupied = new Int32Array(size);
let occ = 0;

function grow() {
  const oldTable = table;
  const oldOccupied = occupied;
  size <<= 1;
  mask = size - 1;
  table = new Int32Array(size * 4);
  occupied = new Int32Array(size);
  for (let k = 0; k < occ; k++) {
    const oldBase = oldOccupied[k] << 2;
    const key = oldTable[oldBase + 3];
    let slot = (key ^ (key >>> 13)) & mask;
    while (table[(slot << 2) + 2] !== 0) slot = (slot + 1) & mask;
    const base = slot << 2;
    table[base] = oldTable[oldBase];
    table[base + 1] = oldTable[oldBase + 1];
    table[base + 2] = oldTable[oldBase + 2];
    table[base + 3] = key;
    occupied[k] = slot;
  }
}

let i = 0;
while (i < n) {
  while (i < n && buf[i] <= 96) i++; // skip whitespace
  if (i >= n) break;
  const start = i;
  let key = 1;
  let len = 0;
  while (i < n && buf[i] > 96) {
    if (len < 6) key = (key << 5) | (buf[i] - 96);
    else key = (key * 33 + buf[i]) | 0;
    len++;
    i++;
  }

  let slot = (key ^ (key >>> 13)) & mask;
  for (;;) {
    const base = slot << 2;
    if (table[base + 2] === 0) {
      table[base] = start;
      table[base + 1] = len;
      table[base + 2] = 1;
      table[base + 3] = key;
      occupied[occ++] = slot;
      if (occ > size - (size >> 2)) grow();
      break;
    }
    if (table[base + 3] === key && table[base + 1] === len) {
      if (len <= 6) {
        table[base + 2]++;
        break;
      }
      const s = table[base];
      let same = true;
      for (let j = 6; j < len; j++) {
        if (buf[s + j] !== buf[start + j]) {
          same = false;
          break;
        }
      }
      if (same) {
        table[base + 2]++;
        break;
      }
    }
    slot = (slot + 1) & mask;
  }
}

// Keep only the best ten, sorted by count descending then word
// ascending, instead of sorting every distinct word.
const topWords = [];
const topCounts = [];

function insertTop(word, count) {
  const topSize = topWords.length;
  if (topSize === 10) {
    const lastCount = topCounts[9];
    if (count < lastCount || (count === lastCount && word > topWords[9])) {
      return;
    }
  }
  let pos = topSize < 10 ? topSize : 9;
  while (pos > 0) {
    const prevCount = topCounts[pos - 1];
    if (prevCount > count || (prevCount === count && topWords[pos - 1] < word)) {
      break;
    }
    if (pos < 10) {
      topWords[pos] = topWords[pos - 1];
      topCounts[pos] = prevCount;
    }
    pos--;
  }
  topWords[pos] = word;
  topCounts[pos] = count;
}

for (let k = 0; k < occ; k++) {
  const base = occupied[k] << 2;
  const count = table[base + 2];
  if (topWords.length === 10) {
    if (count < topCounts[9]) continue;
    if (count === topCounts[9]) {
      // Tied with tenth place: compare the raw bytes against the tenth
      // word first, and only build the string if this word displaces it.
      const s = table[base];
      const len = table[base + 1];
      const other = topWords[9];
      const shared = len < other.length ? len : other.length;
      let cmp = 0;
      for (let j = 0; j < shared; j++) {
        const d = buf[s + j] - other.charCodeAt(j);
        if (d !== 0) {
          cmp = d;
          break;
        }
      }
      if (cmp === 0) cmp = len - other.length;
      if (cmp >= 0) continue;
    }
  }
  insertTop(buf.toString('latin1', table[base], table[base] + table[base + 1]), count);
}

let out = '';
for (let k = 0; k < topWords.length; k++) {
  out += topWords[k] + ' ' + topCounts[k] + '\n';
}

writeFileSync(outputDir + '/' + inputName.slice(0, -3) + '.out', out);
