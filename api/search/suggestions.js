import apiHandler from '../_shared.js'

export default function handler(req, res) {
  return apiHandler(req, res, 'search/suggestions')
}