// Links look like /gaming-headsets-and-audio-accessories/razer-base-station-v3-chroma/RC21-02360100-R3U1
// No picture or price: they aren’t in the link, and Razer doesn’t let other sites read its pages.
export default {
  name: 'Razer',
  owns: host => /(^|\.)razer\.com$/.test(host),
}
