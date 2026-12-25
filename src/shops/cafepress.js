// Links look like /+be_the_person_mens_hooded_sweatshirt,759700424, which the general rules read well.
// No picture or price: the picture's address passes on to servers whose names vary, which our page can't all allow, and CafePress doesn't let other sites read its pages.
export default {
  name: 'CafePress',
  owns: host => /(^|\.)cafepress\.(com|ca|co\.uk|com\.au)$/.test(host),
}
