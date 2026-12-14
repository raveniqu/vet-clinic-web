import type { ReactNode } from "react";
import {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useState,
} from "react";
import { useAppointmentsBoardData } from "#/client/features/appointments/hooks/appointment/use-appointments";
import type {
	CalendarVetKey,
	MobileVetFilterKey,
} from "#/client/features/appointments/models/appointment/appointment.model";

interface AppointmentFilterContextValue {
	visibleVetKeys: readonly CalendarVetKey[];
	toggleVisibleVetKey: (key: CalendarVetKey) => void;
	selectAllVets: () => void;
	mobileVetFilter: MobileVetFilterKey;
	setMobileVetFilter: (key: MobileVetFilterKey) => void;
	showWeeklyHolidays: boolean;
	setShowWeeklyHolidays: (show: boolean) => void;
	showScheduleOverlays: boolean;
	setShowScheduleOverlays: (show: boolean) => void;
	showInactiveAppointments: boolean;
	setShowInactiveAppointments: (show: boolean) => void;
}

const AppointmentFilterContext =
	createContext<AppointmentFilterContextValue | null>(null);

export function AppointmentFilterProvider({
	children,
}: {
	children: ReactNode;
}) {
	const { vets } = useAppointmentsBoardData();

	const defaultVetKeys = useMemo<readonly CalendarVetKey[]>(
		() => [...vets.map((vet) => vet.employeeId), "UNASSIGNED"],
		[vets],
	);

	const [visibleVetKeys, setVisibleVetKeys] = useState<
		readonly CalendarVetKey[]
	>(() => defaultVetKeys);
	const [mobileVetFilter, setMobileVetFilter] =
		useState<MobileVetFilterKey>("ALL");
	const [showWeeklyHolidays, setShowWeeklyHolidays] = useState(true);
	const [showScheduleOverlays, setShowScheduleOverlays] = useState(true);
	const [showInactiveAppointments, setShowInactiveAppointments] =
		useState(false);

	// Keep newly added vets in sync when roster loads/updates without clobbering manual deselections
	useEffect(() => {
		setVisibleVetKeys((prev) => {
			if (prev.length === 0) return prev;
			const validSet = new Set<CalendarVetKey>(defaultVetKeys);
			const next = prev.filter((k) => validSet.has(k));
			return next.length === prev.length ? prev : next;
		});
	}, [defaultVetKeys]);

	const toggleVisibleVetKey = useCallback((key: CalendarVetKey) => {
		setVisibleVetKeys((prev) =>
			prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key],
		);
	}, []);

	const selectAllVets = useCallback(() => {
		setVisibleVetKeys(defaultVetKeys);
	}, [defaultVetKeys]);

	const value = useMemo<AppointmentFilterContextValue>(
		() => ({
			visibleVetKeys,
			toggleVisibleVetKey,
			selectAllVets,
			mobileVetFilter,
			setMobileVetFilter,
			showWeeklyHolidays,
			setShowWeeklyHolidays,
			showScheduleOverlays,
			setShowScheduleOverlays,
			showInactiveAppointments,
			setShowInactiveAppointments,
		}),
		[
			mobileVetFilter,
			selectAllVets,
			showInactiveAppointments,
			showScheduleOverlays,
			showWeeklyHolidays,
			toggleVisibleVetKey,
			visibleVetKeys,
		],
	);

	return (
		<AppointmentFilterContext.Provider value={value}>
			{children}
		</AppointmentFilterContext.Provider>
	);
}

export function useAppointmentFilterContext() {
	const ctx = useContext(AppointmentFilterContext);
	if (!ctx) {
		throw new Error(
			"useAppointmentFilterContext must be used inside AppointmentFilterProvider",
		);
	}
	return ctx;
}
