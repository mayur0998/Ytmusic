import YTMusic from 'ytmusic-api'
import { applyProxyToAxios, getProxyUrl } from './apply-proxy.js'

let client = null
let initPromise = null
let initError = null
let proxyApplied = false

export function getHealthPayload() {
  return {
    ok: Boolean(client) && !initError,
    error: initError,
    signedIn: Boolean(process.env.YTMUSIC_COOKIES),
    proxy: Boolean(getProxyUrl()),
    proxyActive: proxyApplied,
  }
}

export async function getYTMusic() {
  if (initError) {
    const err = new Error(initError)
    err.status = 503
    throw err
  }
  if (client) return client

  if (!initPromise) {
    initPromise = (async () => {
      const ytmusic = new YTMusic()
      proxyApplied = applyProxyToAxios(ytmusic.client)

      const options = {}
      if (process.env.YTMUSIC_COOKIES) options.cookies = process.env.YTMUSIC_COOKIES
      if (process.env.YTMUSIC_GL) options.GL = process.env.YTMUSIC_GL
      if (process.env.YTMUSIC_HL) options.HL = process.env.YTMUSIC_HL
      await ytmusic.initialize(options)
      client = ytmusic
      return ytmusic
    })().catch((err) => {
      initError = err.message || String(err)
      initPromise = null
      const wrapped = new Error(initError)
      wrapped.status = 503
      throw wrapped
    })
  }

  return initPromise
}