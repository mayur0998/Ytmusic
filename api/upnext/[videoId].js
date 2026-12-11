import apiHandler from '../_shared.js'

export default function handler(req, res) {
  const id = req.query.videoId
  return apiHandler(req, res, `upnext/${encodeURIComponent(id)}`)
}