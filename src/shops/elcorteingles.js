// Links look like /videojuegos/A201442880-consola-nintendo-switch-2-con-bateria-accesible/
// No picture or price: they aren't in the link, and El Corte Inglés turned our questions away, so we couldn't check for another way.
export default {
  name: 'El Corte Inglés',
  owns: host => /(^|\.)elcorteingles\.es$/.test(host),
}
