import fs from 'node:fs/promises'
import {RESULTS_FILE} from './constants.js'

export async function loadResults(): Promise<Map<string, ProxyHealthResult>> {
	try {
		const content = await fs.readFile(RESULTS_FILE, 'utf8')
		const data = JSON.parse(content) as ProxyHealthResult[]
		const map = new Map<string, ProxyHealthResult>()
		for (const item of data) {
			map.set(`${item.protocol}://${item.host}:${item.port}`, item)
		}
		return map
	} catch {
		return new Map<string, ProxyHealthResult>()
	}
}

export async function saveResults(results: Map<string, ProxyHealthResult>) {
	const data = Array.from(results.values())
	await fs.writeFile(RESULTS_FILE, JSON.stringify(data, null, 2))
}
