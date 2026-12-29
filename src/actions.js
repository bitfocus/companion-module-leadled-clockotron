const UNITS = [
	{ id: 's', label: 'Seconds' },
	{ id: 'm', label: 'Minutes' },
	{ id: 'h', label: 'Hours' },
]
const SPEEDS = [
	{ id: 'slower', label: 'Slower' },
	{ id: 'normal', label: 'Normal' },
	{ id: 'faster', label: 'Faster' },
]
const DIGITS = Array.from({ length: 10 }, (_, i) => ({ id: `${i}`, label: `${i}` }))

export function getActions(instance) {
	const send = (path) => instance.device?.send(path)
	const simple = (name, path) => ({ name, options: [], callback: () => send(path) })
	const choose = (name, id, label, choices, initial, getPath) => ({
		name,
		options: [{ type: 'dropdown', id, label, default: initial, choices }],
		callback: ({ options }) => send(getPath(options[id])),
	})
	return {
		toggle: simple('Toggle Timer', 'start'),
		clear: simple('Clear Input', 'clear'),
		reset: simple('Reset Timer', 'reset'),
		postClock: simple('Enter', 'postClock'),
		increment: choose('Increment', 'unit', 'Unit', UNITS, 's', (unit) => `${unit}Up`),
		decrement: choose('Decrement', 'unit', 'Unit', UNITS, 's', (unit) => `${unit}Down`),
		speed: choose('Speed', 'verb', 'Speed', SPEEDS, 'normal', (speed) => speed),
		numpad: choose('Numpad', 'digit', 'Digit', DIGITS, '0', (digit) => `digit?value=${digit}`),
	}
}
