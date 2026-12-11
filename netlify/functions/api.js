import { handleApiRoute } from '../../server/handle-api.js'

export async function handler(event) {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json',
  }

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers, body: '' }
  }

  if (event.httpMethod !== 'GET') {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ error: 'Method not allowed' }),
    }
  }

  const raw =
    event.path?.replace(/^\/\.netlify\/functions\/api\/?/, '') ||
    event.path?.replace(/^\/api\/?/, '') ||
    event.rawPath?.replace(/^\/api\/?/, '') ||
    ''

  const routePath = decodeURIComponent(raw)

  try {
    const result = await handleApiRoute(routePath, event.queryStringParameters || {})
    return {
      statusCode: result.status,
      headers,
      body: JSON.stringify(result.body),
    }
  } catch (err) {
    console.error(err)
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: err.message || 'Server error' }),
    }
  }
}