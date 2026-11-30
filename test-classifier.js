#!/usr/bin/env node
/**
 * Test harness for CekPenipu classifier.
 * Runs every built-in example from examples.json + extra tests,
 * prints PASS/FAIL per case and a summary. Exit code 0 only on 100% PASS.
 *
 * Usage: node test-classifier.js
 */
'use strict';

const fs = require('fs');
const path = require('path');
const { classify } = require('./classifier.js');

const data = JSON.parse(fs.readFileSync(path.join(__dirname, 'examples.json'), 'utf8'));
const cases = [...data.examples, ...data.extraTests];

const VERDICT_LABEL = { safe: 'Aman', suspicious: 'Mencurigakan', scam: 'Penipuan' };

let passed = 0;
let failed = 0;

console.log('CekPenipu classifier test');
console.log('=========================');
console.log(`Total cases: ${cases.length} (${data.examples.length} built-in + ${data.extraTests.length} extra)\n`);

for (const c of cases) {
  const r = classify(c.text);
  const ok = r.verdict === c.expectedVerdict;
  if (ok) passed++; else failed++;
  const flags = r.flags.map(f => `${f.id}(${f.weight})`).join(', ') || '-';
  console.log(`${ok ? 'PASS' : 'FAIL'}  [${c.id}] ${c.category}`);
  console.log(`      expected=${VERDICT_LABEL[c.expectedVerdict]}  got=${VERDICT_LABEL[r.verdict]} (score ${r.score})`);
  console.log(`      flags: ${flags}`);
  if (!ok) {
    console.log(`      text: ${c.text}`);
  }
}

console.log('\n=========================');
console.log(`Result: ${passed}/${cases.length} PASS, ${failed} FAIL`);
if (failed === 0) {
  console.log('ALL TESTS PASSED ✔');
  process.exit(0);
} else {
  console.log('SOME TESTS FAILED ✘');
  process.exit(1);
}
