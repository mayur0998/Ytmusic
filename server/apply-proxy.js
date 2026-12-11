import { HttpProxyAgent } from 'http-proxy-agent'
import { HttpsProxyAgent } from 'https-proxy-agent'

/**
 * Routes ytmusic-api's axios client through a proxy (residential/datacenter).
 * Env: YTMUSIC_PROXY (preferred) or HTTPS_PROXY / HTTP_PROXY
 */
export function getProxyUrl() {
  return (
    process.env.YTMUSIC_PROXY?.trim() ||
    process.env.HTTPS_PROXY?.trim() ||
    process.env.HTTP_PROXY?.trim() ||
    ''
  )
}

export function applyProxyToAxios(axiosInstance) {
  const proxyUrl = getProxyUrl()
  if (!proxyUrl || !axiosInstance?.defaults) return false

  const httpsAgent = new HttpsProxyAgent(proxyUrl)
  const httpAgent = new HttpProxyAgent(proxyUrl)

  axiosInstance.defaults.httpsAgent = httpsAgent
  axiosInstance.defaults.httpAgent = httpAgent
  // Must be false when custom agents are set
  axiosInstance.defaults.proxy = false

  return true
}