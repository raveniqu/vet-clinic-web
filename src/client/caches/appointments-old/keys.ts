export const appointmentKeys = {
	all: ["appointments-old"] as const,
	workspace: () => [...appointmentKeys.all, "workspace"] as const,
};
