import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import type { ReactNode } from "react";
import {
	createContext,
	useCallback,
	useContext,
	useMemo,
	useState,
} from "react";
import { getClinicBusinessHoursQuery } from "#/client/caches/core/queries/get-clinic-business-hours.query";
import { getClinicClosuresQuery } from "#/client/caches/core/queries/get-clinic-closures.query";
import type { ClosureListFilterDto } from "#/shared/schemas/core/core-enums.schema";
import type {
	ClinicBusinessHourDto,
	ClinicClosureDto,
} from "#/shared/schemas/core/core-responses.schema";
import type { ClinicBusinessHoursTab } from "../models/clinic-business-hours.model";

interface ClinicBusinessHoursContextValue {
	businessHours: readonly ClinicBusinessHourDto[];
	closures: readonly ClinicClosureDto[];
	activeTab: ClinicBusinessHoursTab;
	setActiveTab: (tab: ClinicBusinessHoursTab) => void;
	editingDayOfWeek: number | null;
	startEditingDay: (dayOfWeek: number) => void;
	stopEditingDay: () => void;
	editingClosureId: number | null;
	startEditingClosure: (closureId: number) => void;
	stopEditingClosure: () => void;
	closureFilter: ClosureListFilterDto;
	setClosureFilter: (filter: ClosureListFilterDto) => void;
	pendingCancelClosure: ClinicClosureDto | null;
	requestCancelClosure: (closure: ClinicClosureDto) => void;
	clearPendingCancelClosure: () => void;
}

const ClinicBusinessHoursContext =
	createContext<ClinicBusinessHoursContextValue | null>(null);

export function ClinicBusinessHoursProvider({
	children,
}: {
	children: ReactNode;
}) {
	const { data: businessHours } = useSuspenseQuery(
		getClinicBusinessHoursQuery(),
	);
	const { data: closures } = useQuery(getClinicClosuresQuery());

	const [activeTab, setActiveTabState] =
		useState<ClinicBusinessHoursTab>("business-hours");
	const [editingDayOfWeek, setEditingDayOfWeek] = useState<number | null>(null);
	const [editingClosureId, setEditingClosureId] = useState<number | null>(null);
	const [closureFilter, setClosureFilter] =
		useState<ClosureListFilterDto>("ACTIVE_ONLY");
	const [pendingCancelClosure, setPendingCancelClosure] =
		useState<ClinicClosureDto | null>(null);

	const setActiveTab = useCallback((tab: ClinicBusinessHoursTab) => {
		setActiveTabState(tab);
		setEditingDayOfWeek(null);
		setEditingClosureId(null);
	}, []);

	const startEditingDay = useCallback((dayOfWeek: number) => {
		setEditingDayOfWeek(dayOfWeek);
	}, []);

	const stopEditingDay = useCallback(() => {
		setEditingDayOfWeek(null);
	}, []);

	const startEditingClosure = useCallback((closureId: number) => {
		setEditingClosureId(closureId);
	}, []);

	const stopEditingClosure = useCallback(() => {
		setEditingClosureId(null);
	}, []);

	const requestCancelClosure = useCallback((closure: ClinicClosureDto) => {
		setPendingCancelClosure(closure);
	}, []);

	const clearPendingCancelClosure = useCallback(() => {
		setPendingCancelClosure(null);
	}, []);

	const value = useMemo<ClinicBusinessHoursContextValue>(
		() => ({
			businessHours,
			closures,
			activeTab,
			setActiveTab,
			editingDayOfWeek,
			startEditingDay,
			stopEditingDay,
			editingClosureId,
			startEditingClosure,
			stopEditingClosure,
			closureFilter,
			setClosureFilter,
			pendingCancelClosure,
			requestCancelClosure,
			clearPendingCancelClosure,
		}),
		[
			activeTab,
			businessHours,
			clearPendingCancelClosure,
			closureFilter,
			closures,
			editingClosureId,
			editingDayOfWeek,
			pendingCancelClosure,
			requestCancelClosure,
			setActiveTab,
			startEditingClosure,
			startEditingDay,
			stopEditingClosure,
			stopEditingDay,
		],
	);

	return (
		<ClinicBusinessHoursContext.Provider value={value}>
			{children}
		</ClinicBusinessHoursContext.Provider>
	);
}

export function useClinicBusinessHoursContext(): ClinicBusinessHoursContextValue {
	const context = useContext(ClinicBusinessHoursContext);
	if (!context) {
		throw new Error(
			"useClinicBusinessHoursContext must be used inside ClinicBusinessHoursProvider",
		);
	}
	return context;
}
