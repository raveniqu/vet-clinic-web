export const authKeys = {
	all: ["auth"] as const,
	currentStaff: () => [...authKeys.all, "current-staff"] as const,
};
