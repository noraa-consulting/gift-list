// Links look like /v/fietsen-en-brommers/fietsen-dames-damesfietsen/m1611662942-gazelle-damesfiets
export default {
  name: 'Marktplaats',
  owns: host => /(^|\.)marktplaats\.nl$/.test(host),
}
