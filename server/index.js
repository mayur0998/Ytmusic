import cors from 'cors'
import express from 'express'
import { handleApiRoute } from './handle-api.js'

const PORT = Number(process.env.PORT) || 3001
const app = express()

app.use(cors())
app.use(express.json())

app.get('/api/*path', async (req, res) => {
  const routePath = req.params.path
  const result = await handleApiRoute(routePath, req.query)
  res.status(result.status).json(result.body)
})

app.listen(PORT, () => {
  console.log(`YTMusic API server http://localhost:${PORT}`)
})