interface ProxyEntry {
	protocol: string
	host: string
	port: number
	region?: string
}

interface ProxyStats {
	totalChecks: number
	successCount: number
	failureCount: number
	avgLatency: number
	availabilityScore: number
}

interface ProxyHealthResult extends ProxyEntry {
	region: string
	ok: boolean
	latency?: number
	exitIp?: string
	lastChecked: string
	error?: string
	stats: ProxyStats
}
