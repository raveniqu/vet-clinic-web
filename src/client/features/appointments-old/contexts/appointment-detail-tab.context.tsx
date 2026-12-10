import type { ReactNode } from "react";
import {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import { useAppointmentsOverlaysContext } from "#/client/features/appointments-old/contexts/appointments-overlays.context";
import { useAppointmentsWorkspaceContext } from "#/client/features/appointments-old/contexts/appointments-workspace.context";
import { getAllowedAppointmentActions } from "#/client/features/appointments-old/models/appointment-transitions.helpers";

export type AppointmentDetailTabKey = "overview" | "contact" | "reschedule";

interface AppointmentDetailTabContextValue {
	activeTab: AppointmentDetailTabKey;
	setActiveTab: (next: AppointmentDetailTabKey) => void;
	handleTabChange: (next: string) => void;
}

const AppointmentDetailTabContext =
	createContext<AppointmentDetailTabContextValue | null>(null);

export function AppointmentDetailTabProvider({
	children,
}: {
	children: ReactNode;
}) {
	const { appointments } = useAppointmentsWorkspaceContext();
	const { activeOverlay } = useAppointmentsOverlaysContext();
	const [activeTab, setActiveTab] =
		useState<AppointmentDetailTabKey>("overview");

	const activeAppointmentId =
		activeOverlay?.kind === "DETAIL" ? activeOverlay.appointmentId : null;
	const activeInitialTab =
		activeOverlay?.kind === "DETAIL"
			? (activeOverlay.initialTab ?? "overview")
			: "overview";

	const currentAppointment = useMemo(() => {
		if (activeAppointmentId === null) return null;
		return (
			appointments.find((item) => item.appointmentId === activeAppointmentId) ??
			null
		);
	}, [activeAppointmentId, appointments]);

	const canReschedule = currentAppointment
		? getAllowedAppointmentActions(currentAppointment).canReschedule
		: false;

	const prevAppointmentIdRef = useRef<number | null>(activeAppointmentId);

	useEffect(() => {
		if (prevAppointmentIdRef.current !== activeAppointmentId) {
			prevAppointmentIdRef.current = activeAppointmentId;
			setActiveTab(activeInitialTab);
		}
	}, [activeAppointmentId, activeInitialTab]);

	useEffect(() => {
		if (activeTab === "reschedule" && !canReschedule) {
			setActiveTab("overview");
		}
	}, [activeTab, canReschedule]);

	const handleTabChange = useCallback((next: string) => {
		if (next === "overview" || next === "contact" || next === "reschedule") {
			setActiveTab(next);
		}
	}, []);

	const value = useMemo<AppointmentDetailTabContextValue>(
		() => ({
			activeTab,
			setActiveTab,
			handleTabChange,
		}),
		[activeTab, handleTabChange],
	);

	return (
		<AppointmentDetailTabContext.Provider value={value}>
			{children}
		</AppointmentDetailTabContext.Provider>
	);
}

export function useAppointmentDetailTabContext(): AppointmentDetailTabContextValue {
	const ctx = useContext(AppointmentDetailTabContext);
	if (!ctx) {
		throw new Error(
			"useAppointmentDetailTabContext must be used within AppointmentDetailTabProvider",
		);
	}
	return ctx;
}
