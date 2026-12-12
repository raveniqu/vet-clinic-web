export const queueKeys = {
	all: ["queues"] as const,
	board: () => [...queueKeys.all, "board"] as const,
};
