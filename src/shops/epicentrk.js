// Links look like /ua/shop/emal-aerozolnaya-universalnaya-dekorativnaya-ral-9005-maxi-color-chernyy-mat-400-ml.html
// No picture or price: they aren't in the link, and Epicentr doesn't let other sites read its pages.
export default {
  name: 'Епіцентр',
  owns: host => /(^|\.)epicentrk\.ua$/.test(host),
}
