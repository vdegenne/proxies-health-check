// import {ProxyAgent} from 'undici'
import {HttpProxyAgent} from 'http-proxy-agent'
import {REQUEST_TIMEOUT} from './constants.js'

export async function checkProxy(
	proxy: ProxyEntry,
): Promise<Omit<ProxyHealthResult, 'stats'>> {
	const start = Date.now()
	const result: Omit<ProxyHealthResult, 'stats'> = {
		...proxy,
		region: proxy.region ?? 'unknown',
		ok: false,
		lastChecked: new Date().toISOString(),
	}

	try {
		const agent = new HttpProxyAgent(
			`${proxy.protocol}://${proxy.host}:${proxy.port}`,
		)
		// const agent = new ProxyAgent(
		// 	`${proxy.protocol}://${proxy.host}:${proxy.port}`,
		// )
		const response = await fetch('https://api.ipify.org?format=json', {
			// @ts-expect-error
			agent,
			signal: AbortSignal.timeout(REQUEST_TIMEOUT),
		})

		const data = (await response.json()) as {ip: string}
		result.ok = true
		result.latency = Date.now() - start
		result.exitIp = data.ip
	} catch (error) {
		result.error = error instanceof Error ? error.message : String(error)
	}
	return result
}
