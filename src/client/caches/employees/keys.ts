export const employeeKeys = {
	all: ["employees"] as const,
	roster: () => [...employeeKeys.all, "roster"] as const,
	clinicOwner: () => [...employeeKeys.all, "clinic-owner"] as const,
};
