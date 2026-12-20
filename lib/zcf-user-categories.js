'use strict'

const { parseModuleDeclarations } = require('./zcf-modules')

// Immediately after the module declarations and backlight-zone table is a
// one-byte total length (including itself), then five length-prefixed names.
// Empty slots are zero length. The slots correspond to category-word bits
// 0x0080 through 0x0800. Confirmed on Sugar Shack, Sel Citron and Meitaki.
function parseUserDefinedCategories (buf, limit = buf.length) {
  if (!Buffer.isBuffer(buf) || !parseModuleDeclarations(buf).length) return []
  const modulesStart = 15 + buf[14]
  const backlightStart = modulesStart + 4 + buf.readUInt32LE(modulesStart)
  if (backlightStart + 7 > limit) return []
  const backlightEnd = backlightStart + 4 + buf.readUInt32LE(backlightStart)
  if (backlightEnd > limit || backlightEnd < backlightStart + 7 ||
      buf[backlightStart + 6] !== 4) return []

  // Validate the intervening table, rather than guessing the category offset.
  const count = buf.readUInt16LE(backlightStart + 4)
  let p = backlightStart + 7
  for (let i = 0; i < count; i++) {
    if (p >= backlightEnd) return []
    const length = buf[p]
    if (!length || p + 1 + length + 3 > backlightEnd) return []
    p += 1 + length + 3
  }
  if (p !== backlightEnd || p >= limit) return []
  const end = p + buf[p]
  if (end < p + 6 || end > limit) return []
  p++
  const names = []
  for (let i = 0; i < 5; i++) {
    if (p >= end) return []
    const length = buf[p++]
    if (p + length > end) return []
    const bytes = buf.subarray(p, p + length)
    const name = bytes.toString('utf8')
    if (!Buffer.from(name, 'utf8').equals(bytes) || /[\x00-\x1f\x7f]/.test(name)) return []
    names.push(name.trim() || null)
    p += length
  }
  return p === end ? names : []
}

function resolveUserDefinedCategories (names, assigned) {
  return assigned.map(label => {
    const slot = /^User Definable ([1-5])$/.exec(label)
    return slot ? names[Number(slot[1]) - 1] || label : label
  })
}

module.exports = { parseUserDefinedCategories, resolveUserDefinedCategories }
