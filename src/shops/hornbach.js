// Links look like /p/akku-bohrschrauber-bosch-professional-gsr-12v-35-fc-inkl-2-x-akku-3-0-ah-und-ladegeraet/10387131/
// No picture or price: they aren't in the link, and Hornbach asked us to prove we're not a robot, so we couldn't check.
export default {
  name: 'Hornbach',
  owns: host => /(^|\.)hornbach\.(de|at|ch|nl|cz|sk|ro|se|lu)$/.test(host),
}
