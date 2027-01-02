import type { ReactNode } from "react";
import {
	createContext,
	useCallback,
	useContext,
	useMemo,
	useState,
} from "react";
import { useAppointmentOverlayContext } from "#/client/features/appointments/contexts/appointment/appointment-overlay.context";
import { formatThaiTimeRangeFromIsos } from "#/client/features/appointments/helpers/appointment/appointment-calendar.helper";
import {
	BOOKING_STATUS_META_MAP,
	getAppointmentTypeVisualMeta,
} from "#/client/features/appointments/helpers/appointment/appointment-display.helper";
import type { ImpactedAppointmentItem } from "#/client/features/appointments/helpers/appointment/appointment-impact.helper";
import {
	findAllImpactedAppointments,
	getImpactedCauseLabel,
	groupImpactedAppointmentsByDate,
	matchesImpactedFilters,
} from "#/client/features/appointments/helpers/appointment/appointment-impact.helper";
import { useAppointmentsBoardData } from "#/client/features/appointments/hooks/appointment/use-appointments";
import type {
	AppointmentImpactedItemView,
	ImpactedAppointmentDateGroup,
	ImpactedCauseFilter,
} from "#/client/features/appointments/models/appointment/appointment-impacted.model";
import {
	formatPhoneNumber,
	formatThaiShortDate,
} from "#/client/shared/helpers/formatters";

interface ImpactedCounts {
	readonly totalCount: number;
	readonly clinicExceptionCount: number;
	readonly clinicClosureCount: number;
	readonly pdpaPhoneCount: number;
}

interface AppointmentImpactedContextValue {
	readonly isOpen: boolean;
	readonly causeFilter: ImpactedCauseFilter;
	readonly setCauseFilter: (filter: ImpactedCauseFilter) => void;
	readonly pdpaPhoneOnly: boolean;
	readonly setPdpaPhoneOnly: (value: boolean) => void;
	readonly hasActiveFilters: boolean;
	readonly resetFilters: () => void;
	readonly counts: ImpactedCounts;
	readonly filteredCount: number;
	readonly dateGroups: readonly ImpactedAppointmentDateGroup[];
	readonly closeSheet: () => void;
	readonly openOverview: (appointmentId: number) => void;
	readonly openQuickReschedule: (item: ImpactedAppointmentItem) => void;
	readonly openQuickCancel: (item: ImpactedAppointmentItem) => void;
	readonly openExceptionsSheet: () => void;
}

const AppointmentImpactedContext =
	createContext<AppointmentImpactedContextValue | null>(null);

export function AppointmentImpactedProvider({
	children,
}: {
	children: ReactNode;
}) {
	const {
		impactedSheetOpen,
		closeImpactedSheet,
		openAppointmentDetail,
		openScheduleExceptions,
	} = useAppointmentOverlayContext();
	const { todayIso, appointments, closures, scheduleExceptions } =
		useAppointmentsBoardData();

	const [causeFilter, setCauseFilter] = useState<ImpactedCauseFilter>("ALL");
	const [pdpaPhoneOnly, setPdpaPhoneOnly] = useState(false);

	const resetFilters = useCallback(() => {
		setCauseFilter("ALL");
		setPdpaPhoneOnly(false);
	}, []);

	const allImpactedItems = useMemo(
		() =>
			findAllImpactedAppointments({
				todayIso,
				appointments,
				closures,
				scheduleExceptions,
			}),
		[appointments, closures, scheduleExceptions, todayIso],
	);

	const counts = useMemo<ImpactedCounts>(() => {
		let clinicExceptionCount = 0;
		let clinicClosureCount = 0;
		let pdpaPhoneCount = 0;
		for (const item of allImpactedItems) {
			if (item.impactKind === "CLINIC_CLOSURE") {
				clinicClosureCount += 1;
			} else {
				clinicExceptionCount += 1;
			}
			if (!item.appointment.ownerAppointmentConsent) {
				pdpaPhoneCount += 1;
			}
		}
		return {
			totalCount: allImpactedItems.length,
			clinicExceptionCount,
			clinicClosureCount,
			pdpaPhoneCount,
		};
	}, [allImpactedItems]);

	const filteredItemViews = useMemo<readonly AppointmentImpactedItemView[]>(
		() =>
			allImpactedItems
				.filter((item) =>
					matchesImpactedFilters(item, {
						causeFilter,
						pdpaPhoneOnly,
					}),
				)
				.map((item) => {
					const { appointment } = item;

					return {
						raw: item,
						appointmentId: appointment.appointmentId,
						appointmentNumber: appointment.appointmentNumber,
						appointmentDate: appointment.appointmentDate,
						dateLabel: formatThaiShortDate(appointment.appointmentDate),
						timeRangeLabel: formatThaiTimeRangeFromIsos(
							appointment.scheduledStartAt,
							appointment.scheduledEndAt,
						),
						isToday: appointment.appointmentDate === todayIso,
						speciesGroup: appointment.speciesGroup,
						petName: appointment.petName,
						petCode: appointment.petCode,
						speciesBreedLabel: `${appointment.speciesName} · ${appointment.breedName}`,
						ownerName: appointment.ownerName,
						rawPhone: appointment.ownerPhone,
						formattedPhone: formatPhoneNumber(appointment.ownerPhone),
						hasPdpaConsent: appointment.ownerAppointmentConsent,
						appointmentTypeLabel: getAppointmentTypeVisualMeta(
							appointment.appointmentType,
						).label,
						appointmentReason: appointment.appointmentReason,
						bookingStatusMeta:
							BOOKING_STATUS_META_MAP[appointment.bookingStatus],
						causeLabel: getImpactedCauseLabel(item.impactKind),
					};
				}),
		[allImpactedItems, causeFilter, pdpaPhoneOnly, todayIso],
	);

	const dateGroups = useMemo(
		() => groupImpactedAppointmentsByDate(filteredItemViews, todayIso),
		[filteredItemViews, todayIso],
	);

	const closeSheet = useCallback(() => {
		resetFilters();
		closeImpactedSheet();
	}, [closeImpactedSheet, resetFilters]);

	const openOverview = useCallback(
		(appointmentId: number) => {
			closeImpactedSheet();
			openAppointmentDetail(appointmentId);
		},
		[closeImpactedSheet, openAppointmentDetail],
	);

	const openQuickReschedule = useCallback(
		(item: ImpactedAppointmentItem) => {
			closeImpactedSheet();
			openAppointmentDetail(item.appointment.appointmentId, {
				initialDialog: "reschedule",
				returnToImpactedAfterAction: true,
				prefillRescheduleNotes: item.conflictTitle,
			});
		},
		[closeImpactedSheet, openAppointmentDetail],
	);

	const openQuickCancel = useCallback(
		(item: ImpactedAppointmentItem) => {
			closeImpactedSheet();
			openAppointmentDetail(item.appointment.appointmentId, {
				initialDialog: "cancel",
				returnToImpactedAfterAction: true,
				prefillCancel: {
					cancellationType: item.suggestedCancellationType,
					cancellationReason: item.defaultCancelReason,
				},
			});
		},
		[closeImpactedSheet, openAppointmentDetail],
	);

	const openExceptionsSheet = useCallback(() => {
		resetFilters();
		closeImpactedSheet();
		openScheduleExceptions({ tab: "list" });
	}, [closeImpactedSheet, openScheduleExceptions, resetFilters]);

	const hasActiveFilters = causeFilter !== "ALL" || pdpaPhoneOnly;

	const value = useMemo<AppointmentImpactedContextValue>(
		() => ({
			isOpen: impactedSheetOpen,
			causeFilter,
			setCauseFilter,
			pdpaPhoneOnly,
			setPdpaPhoneOnly,
			hasActiveFilters,
			resetFilters,
			counts,
			filteredCount: filteredItemViews.length,
			dateGroups,
			closeSheet,
			openOverview,
			openQuickReschedule,
			openQuickCancel,
			openExceptionsSheet,
		}),
		[
			causeFilter,
			closeSheet,
			counts,
			dateGroups,
			filteredItemViews.length,
			hasActiveFilters,
			impactedSheetOpen,
			openExceptionsSheet,
			openOverview,
			openQuickCancel,
			openQuickReschedule,
			pdpaPhoneOnly,
			resetFilters,
		],
	);

	return (
		<AppointmentImpactedContext.Provider value={value}>
			{children}
		</AppointmentImpactedContext.Provider>
	);
}

export function useAppointmentImpactedContext(): AppointmentImpactedContextValue {
	const context = useContext(AppointmentImpactedContext);
	if (!context) {
		throw new Error(
			"useAppointmentImpactedContext must be used inside AppointmentImpactedProvider",
		);
	}
	return context;
}
