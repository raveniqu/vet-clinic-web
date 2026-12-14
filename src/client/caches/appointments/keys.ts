export const appointmentKeys = {
	all: ["appointments"] as const,
	board: () => [...appointmentKeys.all, "board"] as const,
};
