// The UI image renders its nginx config from a template when it starts, with
// envsubst and the names its NGINX_ENVSUBST_FILTER lists. The package does it
// instead: here the API is on loopback, and this is the Bitcoin app.
const values: Record<string, string> = {
  API_HOST: '127.0.0.1',
  LS_COIN: 'btc',
  LS_APP_VERSION: '',
}

/**
 * Fills in the template. A name that a newer image added and that is not in
 * here would stop nginx with "unknown variable", so that is said plainly.
 */
export function renderNginxConfig(template: string): string {
  const text = Object.entries(values).reduce(
    (t, [name, value]) => t.split('${' + name + '}').join(value),
    template,
  )
  const missing = text.match(/\$\{[A-Z0-9_]+\}/)
  if (missing)
    throw new Error(`The dashboard's nginx template wants ${missing[0]}`)
  return text
}
