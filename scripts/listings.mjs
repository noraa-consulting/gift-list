// Writes the two lists that tell AI assistants which skills this site publishes, from the skills themselves.
//   agent-skills/index.json  https://github.com/cloudflare/agent-skills-discovery-rfc (a draft)
//   ai-catalog.json          https://agenticresourcediscovery.org/spec/
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { HOME } from '../public/where.js'
const at = 'public/.well-known', asks = {
  'gift-list': ['make a birthday wish list I can share with my family', 'add this to my gift list', 'what is still needed on the gift list my sister sent me', 'mark that I am getting the kite from this list'],
}
export function listings() {
  const skills = readdirSync(`${at}/agent-skills`, { withFileTypes: true }).filter(f => f.isDirectory()).map(({ name }) => {
    const file = readFileSync(`${at}/agent-skills/${name}/SKILL.md`), top = file.toString().match(/^---\n([\s\S]*?)\n---\n/)?.[1] ?? '', get = k => top.match(new RegExp(`^${k}: (.+)$`, 'm'))?.[1]
    const description = get('description')
    if (get('name') !== name || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name) || !description || description.length > 1024 || !asks[name]) throw new Error(`The skill ${name} needs a matching name, a description and some examples of what people ask`)
    return { name, description, digest: `sha256:${createHash('sha256').update(file).digest('hex')}` }
  })
  const json = v => `${JSON.stringify(v, null, 2)}\n`
  return {
    [`${at}/agent-skills/index.json`]: json({ $schema: 'https://schemas.agentskills.io/discovery/0.2.0/schema.json', skills: skills.map(s => ({ name: s.name, type: 'skill-md', description: s.description, url: `${s.name}/SKILL.md`, digest: s.digest })) }),
    [`${at}/ai-catalog.json`]: json({ specVersion: '1.0', host: { displayName: 'Noraa Consulting' }, entries: skills.map(s => ({ identifier: `urn:air:${new URL(HOME).host}:${s.name}:skill`, displayName: 'Gift list', type: 'application/agent-skills+md', url: `${HOME}/.well-known/agent-skills/${s.name}/SKILL.md`, description: s.description, representativeQueries: asks[s.name] })) }),
  }
}
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) for (const [f, text] of Object.entries(listings())) writeFileSync(f, text)
