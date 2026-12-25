// Links look like /nfl/kansas-city-chiefs/patrick-mahomes-kansas-city-chiefs-nike-vapor-fuse-limited-jersey-red/o-2405+t-03153670+p-9411791989+z-8-2459728550
// No picture or price: Fanatics turned our questions away, so we couldn't check for them.
export default {
  name: 'Fanatics',
  owns: host => /(^|\.)fanatics\.com$/.test(host),
}
