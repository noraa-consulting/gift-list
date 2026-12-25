import { ask, askHost, pictureHost } from './microsoft-store.js'

// Links look like /en-us/microsoft-365/p/office-home-business-2024/CFQ7TTC0PBM7
export default {
  name: 'Microsoft',
  owns: host => /(^|\.)microsoft\.com$/.test(host),
  ask,
  askHost,
  pictureHost,
}
