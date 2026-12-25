// Links look like /smartfony-i-zegarki/smartfony/smartfon-samsung-galaxy-s25-5g-12-256gb-6-2-120hz-granatowy-sm-s931
// No picture or price: they aren't in the link, and Media Expert turned our questions away, so we couldn't check.
export default {
  name: 'Media Expert',
  owns: host => /(^|\.)mediaexpert\.pl$/.test(host),
}
