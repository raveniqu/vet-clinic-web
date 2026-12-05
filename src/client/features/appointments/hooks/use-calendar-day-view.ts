import { useEffect, useMemo, useState } from "react";
import { useAppointmentsOverlaysContext } from "#/client/features/appointments/contexts/appointments-overlays.context";
import { useAppointmentsWorkspaceContext } from "#/client/features/appointments/contexts/appointments-workspace.context";
import type { CalendarVetColumnContextValue } from "#/client/features/appointments/contexts/calendar-vet-column.context";
import {
	getClinicClosuresForDate,
	getVetDutyIntervalsForDate,
	getVetLeavesForDate,
} from "#/client/features/appointments/models/appointment-availability.helpers";
import type { CalendarVetKey } from "#/client/features/appointments/models/appointments.model";
import { INACTIVE_BOOKING_STATUSES } from "#/client/features/appointments/models/appointments.model";
import {
	addDaysToIsoDate,
	CALENDAR_END_MINUTE,
	CALENDAR_HOUR_HEIGHT_PX,
	CALENDAR_PX_PER_MINUTE,
	CALENDAR_START_MINUTE,
	formatMinutesToHhMm,
	getBangkokMinuteOfDay,
	getCalendarHourMarks,
} from "#/client/features/appointments/models/appointments-calendar.helpers";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";

export function useCalendarDayView() {
	const isMobile = useIsMobile();
	const {
		todayIso,
		selectedDate,
		setSelectedDate,
		vets,
		visibleVetKeys,
		appointments,
		closures,
		workSchedules,
		approvedLeaves,
		showInactiveAppointments,
		selectAllVets,
	} = useAppointmentsWorkspaceContext();
	const { openCreateBooking } = useAppointmentsOverlaysContext();

	const [currentMinuteOfDay, setCurrentMinuteOfDay] = useState(() =>
		getBangkokMinuteOfDay(new Date().toISOString()),
	);
	const [mobileSelectedVetKey, setMobileSelectedVetKey] =
		useState<CalendarVetKey>(() => visibleVetKeys[0] ?? 1);

	useEffect(() => {
		const timer = setInterval(() => {
			setCurrentMinuteOfDay(getBangkokMinuteOfDay(new Date().toISOString()));
		}, 60_000);
		return () => clearInterval(timer);
	}, []);

	const hourMarks = useMemo(() => getCalendarHourMarks(), []);
	const totalGridHeightPx =
		(CALENDAR_END_MINUTE - CALENDAR_START_MINUTE) * CALENDAR_PX_PER_MINUTE;

	const dayClosure = useMemo(() => {
		const list = getClinicClosuresForDate(selectedDate, closures);
		return list[0] ?? null;
	}, [closures, selectedDate]);

	const visibleAppointments = useMemo(() => {
		return appointments.filter((item) => {
			if (item.appointmentDate !== selectedDate) return false;
			if (
				!showInactiveAppointments &&
				INACTIVE_BOOKING_STATUSES.has(item.bookingStatus)
			) {
				return false;
			}
			return true;
		});
	}, [appointments, selectedDate, showInactiveAppointments]);

	const allColumns = useMemo<readonly CalendarVetColumnContextValue[]>(() => {
		const result: CalendarVetColumnContextValue[] = [];

		for (const vet of vets) {
			if (!visibleVetKeys.includes(vet.employeeId)) continue;
			const leaves = getVetLeavesForDate(
				vet.employeeId,
				selectedDate,
				approvedLeaves,
			);
			const duties = getVetDutyIntervalsForDate(
				vet.employeeId,
				selectedDate,
				workSchedules,
			);

			let subtitle = "นอกเวลาเวรวันนี้";
			if (dayClosure) {
				subtitle = "คลินิกปิดทำการ";
			} else if (leaves.length > 0) {
				subtitle = `ลางาน (${leaves[0]?.reason ?? "อนุมัติแล้ว"})`;
			} else if (duties.length > 0) {
				subtitle = `เวร ${duties
					.map(
						(d) =>
							`${formatMinutesToHhMm(d.startMinute)}–${formatMinutesToHhMm(d.endMinute)}`,
					)
					.join(", ")}`;
			}

			result.push({
				veterinarianId: vet.employeeId,
				vet,
				columnLabel: vet.fullName,
				columnSubtitle: subtitle,
				appointments: visibleAppointments.filter(
					(apt) => apt.veterinarianId === vet.employeeId,
				),
			});
		}

		if (visibleVetKeys.includes("UNASSIGNED")) {
			result.push({
				veterinarianId: null,
				vet: null,
				columnLabel: "ยังไม่ระบุสัตวแพทย์",
				columnSubtitle: "รอจัดสรรหน้าเคาน์เตอร์",
				appointments: visibleAppointments.filter(
					(apt) => apt.veterinarianId === null,
				),
			});
		}

		return result;
	}, [
		approvedLeaves,
		dayClosure,
		selectedDate,
		vets,
		visibleAppointments,
		visibleVetKeys,
		workSchedules,
	]);

	const displayedColumns = useMemo(() => {
		if (!isMobile || allColumns.length <= 1) return allColumns;
		const matched = allColumns.find((col) =>
			mobileSelectedVetKey === "UNASSIGNED"
				? col.veterinarianId === null
				: col.veterinarianId === mobileSelectedVetKey,
		);
		return matched ? [matched] : allColumns.slice(0, 1);
	}, [allColumns, isMobile, mobileSelectedVetKey]);

	const mobileVetOptions = useMemo(
		() =>
			allColumns.map((col) => ({
				value:
					col.veterinarianId === null
						? "UNASSIGNED"
						: String(col.veterinarianId),
				label: `${col.vet ? col.vet.shortName : col.columnLabel} (${col.appointments.length})`,
			})),
		[allColumns],
	);

	const handleMobileVetChange = (value: string | null) => {
		if (!value) return;
		if (value === "UNASSIGNED") {
			setMobileSelectedVetKey("UNASSIGNED");
			return;
		}
		const num = Number(value);
		if (Number.isFinite(num)) {
			setMobileSelectedVetKey(num);
		}
	};

	const isToday = selectedDate === todayIso;
	const showCurrentTimeLine =
		isToday &&
		currentMinuteOfDay >= CALENDAR_START_MINUTE &&
		currentMinuteOfDay <= CALENDAR_END_MINUTE;
	const currentTimeTopPx =
		(currentMinuteOfDay - CALENDAR_START_MINUTE) * CALENDAR_PX_PER_MINUTE;
	const currentTimeLabel = formatMinutesToHhMm(currentMinuteOfDay);

	const goToNextOpenDay = () => {
		setSelectedDate(addDaysToIsoDate(selectedDate, 1));
	};

	return {
		isMobile,
		selectedDate,
		dayClosure,
		hourMarks,
		hourHeightPx: CALENDAR_HOUR_HEIGHT_PX,
		totalGridHeightPx,
		columns: displayedColumns,
		hasNoColumnsSelected: allColumns.length === 0,
		selectAllVets,
		goToNextOpenDay,
		mobileVetOptions,
		mobileVetValue:
			mobileSelectedVetKey === "UNASSIGNED"
				? "UNASSIGNED"
				: String(mobileSelectedVetKey),
		handleMobileVetChange,
		showCurrentTimeLine,
		currentTimeTopPx,
		currentTimeLabel,
		openCreateToday: () => openCreateBooking({ appointmentDate: selectedDate }),
	};
}
