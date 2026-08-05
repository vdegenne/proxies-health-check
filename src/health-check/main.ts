// import proxiesList from '../../proxies-list.json' with {type: 'json'}
import {checkProxy} from './checker.js'
import {
	BATCH_SIZE,
	CHECK_INTERVAL,
	REQUEST_TIMEOUT,
	RESULTS_FILE,
} from './constants.js'
import {loadResults, saveResults} from './storage.js'
import {readFileSync} from 'node:fs'

const t = setTimeout(() => {})

const proxiesList = JSON.parse(
	readFileSync('./proxies-list.json').toString(),
) as ProxyEntry[]

async function startHealthCheck() {
	const resultsMap = await loadResults()
	const proxies = proxiesList as ProxyEntry[]
	console.log(`
╭──────────────────────────────────────╮
│        Proxy Health Checker          │
╰──────────────────────────────────────╯

Configuration:
  Total proxies loaded : ${proxiesList.length}
  Region filter        : ${/*requestedRegion undefined ?? 'none'*/ 'TO UPDATE'}
  Proxies to check     : ${proxies.length}

Checker:
  Request timeout      : ${REQUEST_TIMEOUT} ms
  Check interval       : ${CHECK_INTERVAL} ms
  Results file         : ${RESULTS_FILE}

Starting health checks...
`)
	console.log(`Starting health checks for ${proxies.length} proxies...`)

	while (true) {
		for (let i = 0; i < proxies.length; i += BATCH_SIZE) {
			const batch = proxies.slice(i, i + BATCH_SIZE)
			console.log(
				`Checking batch ${i / BATCH_SIZE + 1} (${batch.length} proxies)...`,
			)

			await Promise.all(
				batch.map(async (proxy) => {
					const health = await checkProxy(proxy)
					const key = `${proxy.protocol}://${proxy.host}:${proxy.port}`
					const prev = resultsMap.get(key)

					const stats: ProxyStats = prev?.stats ?? {
						totalChecks: 0,
						successCount: 0,
						failureCount: 0,
						avgLatency: 0,
						availabilityScore: 0,
					}

					stats.totalChecks++
					if (health.ok) {
						stats.successCount++
						stats.avgLatency =
							(stats.avgLatency * (stats.successCount - 1) +
								(health.latency ?? 0)) /
							stats.successCount
					} else {
						stats.failureCount++
					}

					stats.availabilityScore =
						((stats.successCount / stats.totalChecks) * 0.7 +
							(1 / (1 + stats.avgLatency / 1000)) * 0.3) *
						100

					const newResult: ProxyHealthResult = {
						...health,
						stats,
					}
					resultsMap.set(key, newResult)
					return newResult
				}),
			)

			await saveResults(resultsMap)
		}
		await new Promise((resolve) => setTimeout(resolve, CHECK_INTERVAL))
	}
}

startHealthCheck()
