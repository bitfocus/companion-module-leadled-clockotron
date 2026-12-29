import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Clockotron } from '../src/clockotron.js'

test('keeps trying to connect, and stops when it is destroyed', async (t) => {
	t.mock.timers.enable({ apis: ['setTimeout'] })
	const urls = []
	let running = false
	t.mock.method(globalThis, 'fetch', async (url) => {
		urls.push(url)
		if (!running) throw new TypeError('fetch failed', { cause: { code: 'ECONNREFUSED' } })
		return new Response('')
	})
	const statuses = []
	const device = new Clockotron({ host: '10.0.0.1' }, { onStatus: (status) => statuses.push(status), onLog: () => {} })
	await device.connect()
	running = true
	t.mock.timers.tick(10_000)
	await new Promise(setImmediate)
	assert.deepEqual(statuses, ['connecting', 'connection_failure', 'ok'])
	assert.deepEqual(urls, Array(2).fill('http://10.0.0.1:5491/api'))

	running = false
	await device.send('start')
	device.destroy()
	t.mock.timers.tick(10_000)
	assert.equal(urls.length, 3)
})
