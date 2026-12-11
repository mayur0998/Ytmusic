import apiHandler from '../_shared.js'

export default function handler(req, res) {
  const id = req.query.albumId
  return apiHandler(req, res, `album/${encodeURIComponent(id)}`)
}