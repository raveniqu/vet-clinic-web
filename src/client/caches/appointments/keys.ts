export const appointmentKeys = {
	all: ["appointments"] as const,
	workspace: () => [...appointmentKeys.all, "workspace"] as const,
};
