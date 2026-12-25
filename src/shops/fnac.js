// Links look like /a11027877/Harry-Potter-Tome-1, or /mp35327005/Avizar-Casque-Audio/w-4 from other sellers
export default {
  name: 'Fnac',
  owns: host => /(^|\.)fnac\.(com|be|ch|es|pt)$/.test(host),
}
