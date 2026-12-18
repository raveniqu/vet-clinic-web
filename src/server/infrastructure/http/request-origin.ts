export function resolveUpstreamOrigin(options: {
	readonly configuredOrigin?: string;
	readonly headerOrigin?: string;
	readonly requestUrlOrigin: string;
}): string {
	const configured = options.configuredOrigin?.trim();
	if (configured && configured.length > 0) {
		return configured;
	}

	const header = options.headerOrigin?.trim();
	if (header && header.length > 0) {
		return header;
	}

	return options.requestUrlOrigin;
}
