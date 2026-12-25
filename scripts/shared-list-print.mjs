// A fingerprint of test/shared-list, the frozen versions of the shared list format. Publishing stops if it isn't the approved one.
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
const at = 'test/shared-list', hash = createHash('sha256')
const files = readdirSync(at, { recursive: true, withFileTypes: true }).filter(f => f.isFile()).map(f => `${f.parentPath}/${f.name}`)
for (const f of [...files, 'test/shared-list.test.mjs'].sort()) hash.update(`${f}\0`).update(readFileSync(f)).update('\0')
console.log(hash.digest('hex').slice(0, 16))
