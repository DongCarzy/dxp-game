#!/usr/bin/env node
/* 运行：node tests/run.js   （或 npm test） */
'use strict';
const path = require('path');
const engine = require(path.join(__dirname, '..', 'src', 'js', 'engine.js'));
const cases = require('./cases.js');

let passed = 0;
let failed = 0;
const results = cases.run(engine, (name, ok, detail) => {
  if (ok) passed++;
  else failed++;
  const mark = ok ? '  ✔ ' : '  ✘ ';
  console.log(mark + name + (detail && (!ok || process.env.VERBOSE) ? '   ' + detail : ''));
});

console.log('\n' + (failed ? '❌' : '✅') + ' 通过 ' + passed + ' / ' + (passed + failed) + ' 条');
process.exit(failed ? 1 : 0);
