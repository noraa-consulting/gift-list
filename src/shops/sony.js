// Links look like https://electronics.sony.com/audio/headphones/headband/p/wh1000xm6-b
// No picture or price: they aren’t in the link, and Sony doesn’t let other sites read its pages.
export default {
  name: 'Sony',
  owns: host => /^((www|electronics)\.)?sony\.com$/.test(host),
  // Only the model number is in the link, with a letter or two for the colour after it.
  title(parts) {
    const p = parts.indexOf('p')
    return p >= 0 && parts[p + 1] ? [parts[p + 1].split('-')[0].toUpperCase()] : []
  },
}
