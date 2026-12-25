const pictureHost = 'https://embed.cdn.pais.scholastic.com'

// Links look like /parent-ecommerce/books/dog-man-collection-books-1-10-9781338806458.html
// No price: it isn't in the link, and Scholastic doesn't let other sites read its pages.
export default {
  name: 'Scholastic',
  owns: host => /^((www|shop)\.)?scholastic\.com$/.test(host),
  // Book covers are filed under the ISBN at the end.
  picture(url) {
    const isbn = url.pathname.match(/\/books\/[^/]*-(97[89]\d{10})\.html$/)?.[1]
    return isbn ? `${pictureHost}/v1/channels/sso/products/identifiers/isbn/${isbn}/primary/renditions/700` : ''
  },
  pictureHost,
  anonymous: true,
}
