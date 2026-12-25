const test = require('node:test'), assert = require('node:assert'), run = require('./__id__.js')();
test('it shouts', () => assert.equal(run({ src: 'shout hello' }).say, 'HELLO'));
test('unknown words get an answer', () => assert.throws(() => run({ src: 'frob' }), e => /means nothing/.test(e.say)));
