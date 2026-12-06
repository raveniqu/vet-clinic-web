import { useEffect, useMemo, useRef, useState } from "react";
import { useAppointmentsOverlaysContext } from "#/client/features/appointments/contexts/appointments-overlays.context";
import { useAppointmentsWorkspaceContext } from "#/client/features/appointments/contexts/appointments-workspace.context";
import type { CalendarVetColumnContextValue } from "#/client/features/appointments/contexts/calendar-vet-column.context";
import {
	getClinicBusinessIntervalsForDate,
	getClinicClosuresForDate,
	getVetDutyIntervalsForDate,
	getVetLeavesForDate,
} from "#/client/features/appointments/models/appointment-availability.helpers";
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
		mobileVetFilter,
		appointments,
		businessHours,
		closures,
		workSchedules,
		approvedLeaves,
		showInactiveAppointments,
		selectAllVets,
	} = useAppointmentsWorkspaceContext();
	const { openCreateBooking } = useAppointmentsOverlaysContext();

	const timelineScrollRef = useRef<HTMLDivElement | null>(null);
	const hasScrolledOnMobileRef = useRef(false);

	const [currentMinuteOfDay, setCurrentMinuteOfDay] = useState(() =>
		getBangkokMinuteOfDay(new Date().toISOString()),
	);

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

	const buildVetColumn = useMemo(
		() =>
			(vetId: number): CalendarVetColumnContextValue | null => {
				const vet = vets.find((item) => item.employeeId === vetId);
				if (!vet) return null;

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

				return {
					veterinarianId: vet.employeeId,
					vet,
					columnLabel: vet.fullName,
					columnSubtitle: subtitle,
					appointments: visibleAppointments.filter(
						(apt) => apt.veterinarianId === vet.employeeId,
					),
					isAllVetsColumn: false,
				};
			},
		[
			approvedLeaves,
			dayClosure,
			selectedDate,
			vets,
			visibleAppointments,
			workSchedules,
		],
	);

	const unassignedColumn = useMemo<CalendarVetColumnContextValue>(
		() => ({
			veterinarianId: null,
			vet: null,
			columnLabel: "ยังไม่ระบุสัตวแพทย์",
			columnSubtitle: "รอจัดสรรหน้าเคาน์เตอร์",
			appointments: visibleAppointments.filter(
				(apt) => apt.veterinarianId === null,
			),
			isAllVetsColumn: false,
		}),
		[visibleAppointments],
	);

	const allColumns = useMemo<readonly CalendarVetColumnContextValue[]>(() => {
		const result: CalendarVetColumnContextValue[] = [];

		for (const vet of vets) {
			if (!visibleVetKeys.includes(vet.employeeId)) continue;
			const built = buildVetColumn(vet.employeeId);
			if (built) result.push(built);
		}

		if (visibleVetKeys.includes("UNASSIGNED")) {
			result.push(unassignedColumn);
		}

		return result;
	}, [buildVetColumn, unassignedColumn, vets, visibleVetKeys]);

	const mobileAllVetsColumn = useMemo<CalendarVetColumnContextValue>(() => {
		const visibleSet = new Set(visibleVetKeys);
		const mergedAppointments = visibleAppointments.filter((apt) => {
			const key =
				apt.veterinarianId === null ? "UNASSIGNED" : apt.veterinarianId;
			return visibleSet.has(key);
		});

		const businessIntervals = getClinicBusinessIntervalsForDate(
			selectedDate,
			businessHours,
		);
		const subtitle = dayClosure
			? "คลินิกปิดทำการ"
			: businessIntervals.length > 0
				? `เปิดบริการ ${businessIntervals
						.map(
							(s) =>
								`${formatMinutesToHhMm(s.startMinute)}–${formatMinutesToHhMm(s.endMinute)}`,
						)
						.join(", ")} น.`
				: "คลินิกปิดทำการ";

		return {
			veterinarianId: null,
			vet: null,
			columnLabel: "สัตวแพทย์ทั้งหมด",
			columnSubtitle: subtitle,
			appointments: mergedAppointments,
			isAllVetsColumn: true,
		};
	}, [
		businessHours,
		dayClosure,
		selectedDate,
		visibleAppointments,
		visibleVetKeys,
	]);

	const displayedColumns = useMemo(() => {
		if (!isMobile) return allColumns;
		if (mobileVetFilter === "ALL") {
			return allColumns.length > 0 ? [mobileAllVetsColumn] : [];
		}
		if (mobileVetFilter === "UNASSIGNED") {
			return [unassignedColumn];
		}
		const specific = buildVetColumn(mobileVetFilter);
		return specific ? [specific] : [mobileAllVetsColumn];
	}, [
		allColumns,
		buildVetColumn,
		isMobile,
		mobileAllVetsColumn,
		mobileVetFilter,
		unassignedColumn,
	]);

	const earliestVisibleMinuteRef = useRef<number | null>(null);
	earliestVisibleMinuteRef.current = useMemo(() => {
		const targetAppointments = displayedColumns[0]?.appointments ?? [];
		if (targetAppointments.length === 0) return null;
		let minMinute = Number.POSITIVE_INFINITY;
		for (const apt of targetAppointments) {
			const m = getBangkokMinuteOfDay(apt.scheduledStartAt);
			if (m < minMinute) minMinute = m;
		}
		return Number.isFinite(minMinute) ? minMinute : null;
	}, [displayedColumns]);

	const lastScrolledKeyRef = useRef<string | null>(null);
	const scrollTriggerKey = `${selectedDate}:${String(mobileVetFilter)}`;

	useEffect(() => {
		if (!isMobile) {
			hasScrolledOnMobileRef.current = false;
			lastScrolledKeyRef.current = null;
			return;
		}
		if (lastScrolledKeyRef.current === scrollTriggerKey) return;
		const scrollEl = timelineScrollRef.current;
		if (!scrollEl) return;
		lastScrolledKeyRef.current = scrollTriggerKey;

		const liveMinute = getBangkokMinuteOfDay(new Date().toISOString());
		let targetMinute = 9 * 60;

		if (
			selectedDate === todayIso &&
			liveMinute >= CALENDAR_START_MINUTE &&
			liveMinute <= CALENDAR_END_MINUTE
		) {
			targetMinute = Math.max(CALENDAR_START_MINUTE, liveMinute - 60);
		} else if (earliestVisibleMinuteRef.current !== null) {
			targetMinute = Math.max(
				CALENDAR_START_MINUTE,
				earliestVisibleMinuteRef.current - 60,
			);
		}

		const targetTopPx = Math.max(
			0,
			(targetMinute - CALENDAR_START_MINUTE) * CALENDAR_PX_PER_MINUTE,
		);

		const prefersReducedMotion = window.matchMedia(
			"(prefers-reduced-motion: reduce)",
		).matches;
		const behavior: ScrollBehavior =
			!hasScrolledOnMobileRef.current || prefersReducedMotion
				? "auto"
				: "smooth";
		hasScrolledOnMobileRef.current = true;

		requestAnimationFrame(() => {
			scrollEl.scrollTo({
				top: targetTopPx,
				behavior,
			});
		});
	}, [isMobile, scrollTriggerKey, selectedDate, todayIso]);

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
		timelineScrollRef,
		selectedDate,
		dayClosure,
		hourMarks,
		hourHeightPx: CALENDAR_HOUR_HEIGHT_PX,
		totalGridHeightPx,
		columns: displayedColumns,
		hasNoColumnsSelected: displayedColumns.length === 0,
		selectAllVets,
		goToNextOpenDay,
		showCurrentTimeLine,
		currentTimeTopPx,
		currentTimeLabel,
		openCreateToday: () => openCreateBooking({ appointmentDate: selectedDate }),
	};
}
