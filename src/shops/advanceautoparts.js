// Links look like /p/dorman-body-bolt-m6-1.0-x-25mm-963-232d/11910833-P
// No picture or price: they aren't in the link, and Advance Auto Parts answers other sites with a check for robots or an error.
export default {
  name: 'Advance Auto Parts',
  owns: host => /^((www|shop)\.)?advanceautoparts\.com$/.test(host),
}
