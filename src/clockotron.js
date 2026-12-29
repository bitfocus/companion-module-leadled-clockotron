import { InstanceStatus } from '@companion-module/base'

const PORT = 5491
const TIMEOUT = 5000
const RETRY = 10_000

export class Clockotron {
	#base
	#events
	#retry
	#abort = new AbortController()

	/**
	 * @param {{ host: string }} options
	 * @param {{ onStatus: Function, onLog: Function }} events
	 */
	constructor({ host }, events) {
		this.#events = events
		if (!host) {
			events.onStatus(InstanceStatus.BadConfig, 'Enter the address of the Clockotron computer')
			return
		}
		this.#base = `http://${host.includes(':') ? `[${host}]` : host}:${PORT}/`
		events.onStatus(InstanceStatus.Connecting)
	}

	destroy() {
		clearTimeout(this.#retry)
		this.#abort.abort()
	}

	/** Checks that Clockotron answers, and keeps trying until it does */
	async connect() {
		if (!this.#base) return
		try {
			await this.#get('api')
		} catch (err) {
			this.#failed(err)
		}
	}

	async send(path) {
		if (!this.#base) return
		this.#events.onLog('debug', `Sending: ${path}`)
		try {
			await this.#get(path)
		} catch (err) {
			if (!this.#abort.signal.aborted) this.#events.onLog('warn', `Command failed: ${describe(err)}`)
			this.#failed(err)
		}
	}

	async #get(path) {
		const response = await fetch(this.#base + path, {
			signal: AbortSignal.any([this.#abort.signal, AbortSignal.timeout(TIMEOUT)]),
		})
		await response.arrayBuffer()
		if (!response.ok) throw new Error(`HTTP ${response.status}`)
		clearTimeout(this.#retry)
		this.#events.onStatus(InstanceStatus.Ok)
	}

	#failed(err) {
		if (this.#abort.signal.aborted) return
		this.#events.onStatus(InstanceStatus.ConnectionFailure, describe(err))
		clearTimeout(this.#retry)
		this.#retry = setTimeout(() => this.connect(), RETRY)
	}
}

function describe(err) {
	if (err.name === 'TimeoutError') return 'Clockotron does not answer'
	if (err.cause?.code === 'ECONNREFUSED') return 'Connection refused. Is Clockotron running?'
	return err.cause?.message || err.message
}
