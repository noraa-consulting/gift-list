// Reads a QR code with the camera. Only loaded when someone asks to scan. Pictures from the camera are looked at here and then dropped:
// they're never kept or sent. Browsers' own readers are missing from Firefox, Safari and Chrome on Windows, so everyone gets the same one.
import { readCode } from './vendor/scan.js'

const MOST = 960 // pixels across: enough to read a code, and quick on an old phone
// Shows the camera in `video` and calls `found` with each new text it reads. `found` returns true once it has what it wants.
// The camera is switched off then, when `stop` is called, and when the video leaves the page.
export async function scan(video, found, wanted = () => true) {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } } })
  let on = true, last = ''
  const stop = () => { on = false; for (const t of stream.getTracks()) t.stop(); video.srcObject = null }
  if (!wanted()) { stop(); return stop } // closed while the browser was still asking
  video.classList.toggle('mirror', stream.getVideoTracks()[0]?.getSettings().facingMode !== 'environment') // a webcam that isn't a mirror is hard to aim at
  video.srcObject = stream
  const canvas = document.createElement('canvas'), g = canvas.getContext('2d', { willReadFrequently: true })
  const look = () => {
    if (!on) return
    if (!video.isConnected || !stream.active) return stop()
    const { videoWidth: w, videoHeight: h } = video
    if (w && h) {
      const by = Math.min(1, MOST / Math.max(w, h)); canvas.width = Math.round(w * by); canvas.height = Math.round(h * by)
      g.drawImage(video, 0, 0, canvas.width, canvas.height)
      let text = ''
      try { text = readCode(g.getImageData(0, 0, canvas.width, canvas.height)) } catch { /* no code in this one */ }
      if (text && text !== last) { last = text; if (found(text)) return stop() }
    }
    setTimeout(look, 120)
  }
  try { await video.play() } catch (err) { if (on && video.isConnected) { stop(); throw err } }
  setTimeout(look) // so whoever asked hears that it started before hearing what it found
  return stop
}
