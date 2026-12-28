import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useAppointmentFilterContext } from "#/client/features/appointments/contexts/appointment/appointment-filter.context";
import { useAppointmentsHeaderContext } from "#/client/features/appointments/contexts/appointments-header.context";
import {
	CALENDAR_HOUR_HEIGHT_PX,
	CALENDAR_PX_PER_MINUTE,
	getCalendarHourMarks,
} from "#/client/features/appointments/helpers/appointment/appointment-calendar.helper";
import { INACTIVE_BOOKING_STATUSES } from "#/client/features/appointments/helpers/appointment/appointment-display.helper";
import { useAppointmentsBoardData } from "#/client/features/appointments/hooks/appointment/use-appointments";
import type {
	AppointmentDayColumnModel,
	MobileVetFilterKey,
} from "#/client/features/appointments/models/appointment/appointment.model";
import {
	getClinicBusinessIntervalsForDate,
	getClinicClosuresForDate,
	getVetDutyIntervalsForDate,
	getVetLeavesForDate,
} from "#/client/shared/helpers/appointment-slot-availability.helper";
import {
	addDaysToIsoDate,
	formatMinutesToHhMm,
	getBangkokMinuteOfDay,
} from "#/client/shared/helpers/bangkok-time.helper";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";

export function useAppointmentDayView() {
	const isMobile = useIsMobile();
	const { selectedDateParam, todayDate, setSelectedDate } =
		useAppointmentsHeaderContext();
	const {
		vets,
		appointments,
		businessHours,
		calendarBounds,
		closures,
		workSchedules,
		approvedLeaves,
	} = useAppointmentsBoardData();
	const {
		visibleVetKeys,
		mobileVetFilter,
		setMobileVetFilter,
		showWeeklyHolidays,
		showInactiveAppointments,
		selectAllVets,
	} = useAppointmentFilterContext();

	const timelineScrollRef = useRef<HTMLDivElement | null>(null);
	const hasScrolledInitialRef = useRef(false);

	const [currentMinuteOfDay, setCurrentMinuteOfDay] = useState(() =>
		getBangkokMinuteOfDay(new Date().toISOString()),
	);

	useEffect(() => {
		const timer = setInterval(() => {
			setCurrentMinuteOfDay(getBangkokMinuteOfDay(new Date().toISOString()));
		}, 60_000);
		return () => clearInterval(timer);
	}, []);

	const hourMarks = useMemo(
		() => getCalendarHourMarks(calendarBounds),
		[calendarBounds],
	);
	const totalGridHeightPx =
		(calendarBounds.endMinute - calendarBounds.startMinute) *
		CALENDAR_PX_PER_MINUTE;

	const dayClosure = useMemo(() => {
		if (!showWeeklyHolidays) return null;
		const list = getClinicClosuresForDate(selectedDateParam, closures);
		return list[0] ?? null;
	}, [closures, selectedDateParam, showWeeklyHolidays]);

	const visibleAppointments = useMemo(() => {
		return appointments.filter((item) => {
			if (item.appointmentDate !== selectedDateParam) return false;
			if (
				!showInactiveAppointments &&
				INACTIVE_BOOKING_STATUSES.has(item.bookingStatus)
			) {
				return false;
			}
			return true;
		});
	}, [appointments, selectedDateParam, showInactiveAppointments]);

	const buildVetColumn = useMemo(
		() =>
			(vetId: number): AppointmentDayColumnModel | null => {
				const vet = vets.find((item) => item.employeeId === vetId);
				if (!vet) return null;

				const leaves = getVetLeavesForDate(
					vet.employeeId,
					selectedDateParam,
					approvedLeaves,
				);
				const duties = getVetDutyIntervalsForDate(
					vet.employeeId,
					selectedDateParam,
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
			selectedDateParam,
			vets,
			visibleAppointments,
			workSchedules,
		],
	);

	const [unassignedCollapseOverride, setUnassignedCollapseOverride] = useState<{
		date: string;
		collapsed: boolean;
	} | null>(null);

	const unassignedAppointments = useMemo(
		() => visibleAppointments.filter((apt) => apt.veterinarianId === null),
		[visibleAppointments],
	);

	const isUnassignedCollapsed =
		unassignedCollapseOverride?.date === selectedDateParam
			? unassignedCollapseOverride.collapsed
			: unassignedAppointments.length === 0;

	const toggleUnassignedColumn = useCallback(() => {
		setUnassignedCollapseOverride((prev) => {
			const current =
				prev?.date === selectedDateParam
					? prev.collapsed
					: unassignedAppointments.length === 0;
			return { date: selectedDateParam, collapsed: !current };
		});
	}, [selectedDateParam, unassignedAppointments.length]);

	const unassignedColumn = useMemo<AppointmentDayColumnModel>(
		() => ({
			veterinarianId: null,
			vet: null,
			columnLabel: "ยังไม่ระบุสัตวแพทย์",
			columnSubtitle: "รอจัดสรรหน้าเคาน์เตอร์",
			appointments: unassignedAppointments,
			isAllVetsColumn: false,
			isCollapsible: !isMobile,
			isCollapsed: !isMobile && isUnassignedCollapsed,
			onToggleCollapse: toggleUnassignedColumn,
		}),
		[
			isMobile,
			isUnassignedCollapsed,
			toggleUnassignedColumn,
			unassignedAppointments,
		],
	);

	const allColumns = useMemo<readonly AppointmentDayColumnModel[]>(() => {
		const result: AppointmentDayColumnModel[] = [];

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

	const mobileAllVetsColumn = useMemo<AppointmentDayColumnModel>(() => {
		const visibleSet = new Set(visibleVetKeys);
		const mergedAppointments = visibleAppointments.filter((apt) => {
			const key =
				apt.veterinarianId === null ? "UNASSIGNED" : apt.veterinarianId;
			return visibleSet.has(key);
		});

		const businessIntervals =
			businessHours !== undefined
				? getClinicBusinessIntervalsForDate(selectedDateParam, businessHours)
				: null;
		const subtitle = dayClosure
			? "คลินิกปิดทำการ"
			: businessIntervals === null
				? "กำลังใช้ตารางเวลามาตรฐาน"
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
		selectedDateParam,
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

	const mobileFilterOptions = useMemo<
		readonly { key: MobileVetFilterKey; label: string }[]
	>(
		() => [
			{ key: "ALL", label: "ทั้งหมด" },
			...vets.map((vet) => ({
				key: vet.employeeId as MobileVetFilterKey,
				label: vet.shortName,
			})),
			{ key: "UNASSIGNED", label: "ไม่ระบุหมอ" },
		],
		[vets],
	);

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
	const scrollTriggerKey = `${selectedDateParam}:${visibleVetKeys.join(",")}`;

	useEffect(() => {
		if (lastScrolledKeyRef.current === scrollTriggerKey) return;
		const scrollEl = timelineScrollRef.current;
		if (!scrollEl) return;
		lastScrolledKeyRef.current = scrollTriggerKey;

		const liveMinute = getBangkokMinuteOfDay(new Date().toISOString());
		let targetMinute = 9 * 60;

		if (
			selectedDateParam === todayDate &&
			liveMinute >= calendarBounds.startMinute &&
			liveMinute <= calendarBounds.endMinute
		) {
			targetMinute = Math.max(calendarBounds.startMinute, liveMinute - 60);
		} else if (earliestVisibleMinuteRef.current !== null) {
			targetMinute = Math.max(
				calendarBounds.startMinute,
				earliestVisibleMinuteRef.current - 60,
			);
		}

		const targetTopPx = Math.max(
			0,
			(targetMinute - calendarBounds.startMinute) * CALENDAR_PX_PER_MINUTE,
		);

		const prefersReducedMotion = window.matchMedia(
			"(prefers-reduced-motion: reduce)",
		).matches;
		const behavior: ScrollBehavior =
			!hasScrolledInitialRef.current || prefersReducedMotion
				? "auto"
				: "smooth";
		hasScrolledInitialRef.current = true;

		requestAnimationFrame(() => {
			scrollEl.scrollTo({
				top: targetTopPx,
				behavior,
			});
		});
	}, [
		calendarBounds.endMinute,
		calendarBounds.startMinute,
		scrollTriggerKey,
		selectedDateParam,
		todayDate,
	]);

	const isToday = selectedDateParam === todayDate;
	const showCurrentTimeLine =
		isToday &&
		currentMinuteOfDay >= calendarBounds.startMinute &&
		currentMinuteOfDay <= calendarBounds.endMinute;
	const currentTimeTopPx =
		(currentMinuteOfDay - calendarBounds.startMinute) * CALENDAR_PX_PER_MINUTE;
	const currentTimeLabel = formatMinutesToHhMm(currentMinuteOfDay);

	const goToNextOpenDay = () => {
		setSelectedDate(addDaysToIsoDate(selectedDateParam, 1));
	};

	return {
		isMobile,
		timelineScrollRef,
		selectedDateParam,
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
		mobileVetFilter,
		setMobileVetFilter,
		mobileFilterOptions,
	};
}
