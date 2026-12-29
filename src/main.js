import { InstanceBase } from '@companion-module/base'
import { getActions } from './actions.js'
import { Clockotron } from './clockotron.js'
import { getConfigFields } from './config.js'
import { UpgradeScripts } from './upgrades.js'

export { UpgradeScripts }

export default class ClockotronInstance extends InstanceBase {
	/** @type {Clockotron | undefined} */
	device

	async init(config) {
		this.setActionDefinitions(getActions(this))
		await this.configUpdated(config)
	}

	async configUpdated(config) {
		await this.destroy()
		this.device = new Clockotron(
			{ host: config.clockotronIp },
			{
				onStatus: (status, message) => this.updateStatus(status, message),
				onLog: (level, message) => this.log(level, message),
			},
		)
		void this.device.connect()
	}

	async destroy() {
		this.device?.destroy()
		this.device = undefined
	}

	getConfigFields() {
		return getConfigFields()
	}
}
