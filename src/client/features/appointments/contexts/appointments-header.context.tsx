import { createContext, useContext, useState } from "react";
import { z } from "zod";

type AppointmentsRange = { label: string; value: "day" | "week" | "month" };

const appointmentsModeSchema = z.enum(["appointment", "queue"]);
type AppointmentsMode = z.infer<typeof appointmentsModeSchema>;

export const appointmentsSearchSchema = z.object({
	mode: appointmentsModeSchema.optional().catch(undefined),
});

interface AppointmentsHeaderContextValue {
	rangeSelectItems: AppointmentsRange[];
	selectedMode: AppointmentsMode;
	setSelectedMode: (mode: AppointmentsMode) => void;
}

const AppointmentsHeaderContext =
	createContext<AppointmentsHeaderContextValue | null>(null);

const RANGE_SELECT_ITEMS: AppointmentsRange[] = [
	{
		label: "รายวัน",
		value: "day",
	},
	{
		label: "สัปดาห์",
		value: "week",
	},
	{
		label: "เดือน",
		value: "month",
	},
];

export function AppointmentsHeaderProvider({
	children,
}: {
	children: React.ReactNode;
}) {
	const [selectedMode, setSelectedMode] =
		useState<AppointmentsMode>("appointment");

	return (
		<AppointmentsHeaderContext.Provider
			value={{
				rangeSelectItems: RANGE_SELECT_ITEMS,
				selectedMode,
				setSelectedMode,
			}}
		>
			{children}
		</AppointmentsHeaderContext.Provider>
	);
}

export function useAppointmentsHeaderContext() {
	const context = useContext(AppointmentsHeaderContext);
	if (!context) {
		throw new Error(
			"useAppointmentsHeaderContext must be used within <AppointmentsHeaderProvider />",
		);
	}
	return context;
}
