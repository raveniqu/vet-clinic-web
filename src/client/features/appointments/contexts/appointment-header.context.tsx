import { createContext, useContext, useState } from "react";

type AppointmentRange = { label: string; value: "day" | "week" | "month" };
type AppointmentMode = "appointment" | "queue";

interface AppointmentHeaderContextValue {
	rangeSelectItems: AppointmentRange[];
	selectedMode: AppointmentMode;
	setSelectedMode: (mode: AppointmentMode) => void;
}

const AppointmentHeaderContext =
	createContext<AppointmentHeaderContextValue | null>(null);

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

export function AppointmentHeaderProvider({
	children,
}: {
	children: React.ReactNode;
}) {
	const [selectedMode, setSelectedMode] =
		useState<AppointmentMode>("appointment");

	return (
		<AppointmentHeaderContext.Provider
			value={{
				rangeSelectItems: RANGE_SELECT_ITEMS,
				selectedMode,
				setSelectedMode,
			}}
		>
			{children}
		</AppointmentHeaderContext.Provider>
	);
}

export function useAppointmentHeaderContext() {
	const context = useContext(AppointmentHeaderContext);
	if (!context) {
		throw new Error(
			"useAppointmentHeaderContext must be used within DashboardHeaderProvider",
		);
	}
	return context;
}
