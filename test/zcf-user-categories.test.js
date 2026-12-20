'use strict'

const assert = require('assert')
const fs = require('fs')
const path = require('path')
const { parse, parseCircuitTable, parseCircuits } = require('../')
const { parseUserDefinedCategories, resolveUserDefinedCategories } = require('../lib/zcf-user-categories')

const fixtures = path.join(__dirname, 'fixtures')
const read = file => fs.readFileSync(path.join(fixtures, file))
const sugar = read('virtual/SugarShack-20261220-01.zcf')
const ss = parse(sugar)
assert.deepStrictEqual(ss.userDefinedCategories, ['SignalkCategory', null, null, null, null])
assert.strictEqual(ss.circuits.length, 113)
const assigned = ss.circuits.filter(c => c.categories.userDefined.includes('SignalkCategory'))
assert.deepStrictEqual(assigned.map(c => c.name), ['SSB Operation 2'])
const ssb = assigned[0]
assert.deepStrictEqual(ssb.userSubCategories, ['SignalkCategory'])
assert.deepStrictEqual(ssb.zcf.category.userSubCategories, ['SignalkCategory'])
assert.strictEqual(ssb.categoryWord, 0xa0)
assert.strictEqual(ssb.showInCircuitList, true)
assert.deepStrictEqual(ssb.virtual.outputs.map(o => [o.module, o.channel]), [[18, 32]])
assert.deepStrictEqual(parseCircuits(sugar).find(c => c.id === 122).userSubCategories, ['SignalkCategory'])
assert.deepStrictEqual(parseCircuitTable(sugar).records.find(c => c.id === 122).userSubCategories, ['SignalkCategory'])

const citron = parse(read('Sel-Citron-02.04.25.zcf'))
assert.deepStrictEqual(citron.userDefinedCategories, ['Telecommunications', null, null, null, null])
assert.deepStrictEqual(citron.circuits.filter(c => c.categories.userDefined.includes('Telecommunications')).map(c => c.name),
  ['Boat Router', 'Router X12', 'Starlink Router'])
for (const file of ['Meitaki-07.04.25.zcf', 'Meitaki-2026-10-15.zcf']) {
  const m = parse(read(file))
  assert.deepStrictEqual(m.userDefinedCategories, ['Winches', 'Furlers', 'Lithium', null, null])
  for (const [name, label] of [['Winch Prt', 'Winches'], ['Furler Jib - IN', 'Furlers'], ['Lithium - Charge Battery', 'Lithium']]) {
    assert.deepStrictEqual(m.circuits.find(c => c.name === name).categories.userDefined, [label])
  }
}
assert.deepStrictEqual(parse(read('TestBench.zcf')).userDefinedCategories, Array(5).fill(null))
assert.deepStrictEqual(resolveUserDefinedCategories([null, 'Custom 2'], ['User Definable 1', 'User Definable 2']), ['User Definable 1', 'Custom 2'])

// Corrupt table length: do not scan forward for strings or reject the circuit table.
const corrupt = Buffer.from(sugar)
const tableOffset = corrupt.indexOf(Buffer.from('SignalkCategory')) - 2
corrupt[tableOffset]--
assert.deepStrictEqual(parseUserDefinedCategories(corrupt), [])
assert.deepStrictEqual(parse(corrupt).circuits.find(c => c.id === 122).categories.userDefined, ['User Definable 1'])
assert.deepStrictEqual(parseUserDefinedCategories(sugar.subarray(0, tableOffset + 3)), [])
console.log('ZCF user-defined category table and fixture tests passed')
