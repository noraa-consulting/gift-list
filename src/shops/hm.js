// Links look like /en_us/productpage.1367198002.html
// No name, picture or price: the link has only a number, and H&M answers other sites with a check for robots or an error.
export default {
  name: 'H&M',
  owns: host => /^(www2?\.)?hm\.com$/.test(host),
  title: () => [], // otherwise the country would be read as the name
}
