export function getConfigFields() {
	return [
		{
			type: 'textinput',
			id: 'clockotronIp',
			label: 'Address of the Clockotron computer',
			width: 12,
			default: '127.0.0.1',
			minLength: 1,
		},
	]
}
