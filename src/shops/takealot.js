// Links look like /sony-wh-ch520-wireless-bluetooth-on-ear-headphones/PLID92893168.
// No picture or price: the link has neither, and we found no way for a web page to ask Takealot for them.
export default {
  name: 'Takealot',
  owns: host => /(^|\.)takealot\.com$/.test(host),
}
