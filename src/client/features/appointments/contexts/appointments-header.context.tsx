import { createContext, useContext, useState } from "react";

type AppointmentRange = { label: string; value: "day" | "week" | "month" };
type AppointmentMode = "appointment" | "queue";

interface AppointmentsHeaderContextValue {
	rangeSelectItems: AppointmentRange[];
	selectedMode: AppointmentMode;
	setSelectedMode: (mode: AppointmentMode) => void;
}

const AppointmentsHeaderContext =
	createContext<AppointmentsHeaderContextValue | null>(null);

const RANGE_SELECT_ITEMS: AppointmentRange[] = [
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
		useState<AppointmentMode>("appointment");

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
