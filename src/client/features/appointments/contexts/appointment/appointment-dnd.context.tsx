import type { ReactNode, PointerEvent as ReactPointerEvent } from "react";
import {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import {
	CALENDAR_END_MINUTE,
	CALENDAR_PX_PER_MINUTE,
	CALENDAR_SLOT_STEP_MINUTES,
	CALENDAR_START_MINUTE,
} from "#/client/features/appointments/helpers/appointment/appointment-calendar.helper";
import { getAllowedAppointmentActions } from "#/client/features/appointments/helpers/appointment/appointment-display.helper";
import { useAppointmentsBoardData } from "#/client/features/appointments/hooks/appointment/use-appointments";
import type {
	AppointmentRescheduleDraft,
	CalendarDragSource,
	CalendarDropColumnMeta,
	CalendarDropTargetPreview,
} from "#/client/features/appointments/models/appointment/appointment.model";
import { evaluateSlotAvailability } from "#/client/shared/helpers/appointment-slot-availability.helper";
import {
	formatMinutesToHhMm,
	getBangkokMinuteOfDay,
} from "#/client/shared/helpers/bangkok-time.helper";
import { toast } from "#/client/shared/shadcn/components/ui/toast";
import type { AppointmentItemDto } from "#/shared/schemas/appointments/appointment-responses.schema";

const DRAG_ACTIVATION_DISTANCE_PX = 6;

interface RegisteredDropColumn {
	element: HTMLElement;
	meta: CalendarDropColumnMeta;
}

interface PendingDragSession {
	source: CalendarDragSource;
	startX: number;
	startY: number;
}

interface AppointmentDndContextValue {
	activeDrag: CalendarDragSource | null;
	ghostPosition: { x: number; y: number } | null;
	dropTargetPreview: CalendarDropTargetPreview | null;
	pendingReschedule: AppointmentRescheduleDraft | null;
	closeRescheduleDialog: () => void;
	registerDropColumn: (
		columnId: string,
		element: HTMLElement | null,
		meta: CalendarDropColumnMeta,
	) => void;
	startPointerDrag: (
		event: ReactPointerEvent<HTMLElement>,
		appointment: AppointmentItemDto,
	) => void;
	consumeSuppressedClick: () => boolean;
}

const AppointmentDndContext = createContext<AppointmentDndContextValue | null>(
	null,
);

export function AppointmentDndProvider({ children }: { children: ReactNode }) {
	const {
		appointments,
		businessHours,
		closures,
		workSchedules,
		approvedLeaves,
		scheduleExceptions,
	} = useAppointmentsBoardData();

	const dropColumnsRef = useRef<Map<string, RegisteredDropColumn>>(new Map());
	const pendingSessionRef = useRef<PendingDragSession | null>(null);
	const suppressNextClickRef = useRef(false);
	const suppressTimerRef = useRef<number | null>(null);

	const [activeDrag, setActiveDrag] = useState<CalendarDragSource | null>(null);
	const [ghostPosition, setGhostPosition] = useState<{
		x: number;
		y: number;
	} | null>(null);
	const [dropTargetPreview, setDropTargetPreview] =
		useState<CalendarDropTargetPreview | null>(null);
	const [pendingReschedule, setPendingReschedule] =
		useState<AppointmentRescheduleDraft | null>(null);

	const activeDragRef = useRef<CalendarDragSource | null>(null);
	activeDragRef.current = activeDrag;

	const dropTargetPreviewRef = useRef<CalendarDropTargetPreview | null>(null);
	dropTargetPreviewRef.current = dropTargetPreview;

	const boardEvalRef = useRef({
		appointments,
		businessHours,
		closures,
		workSchedules,
		approvedLeaves,
		scheduleExceptions,
	});
	boardEvalRef.current = {
		appointments,
		businessHours,
		closures,
		workSchedules,
		approvedLeaves,
		scheduleExceptions,
	};

	const registerDropColumn = useCallback(
		(
			columnId: string,
			element: HTMLElement | null,
			meta: CalendarDropColumnMeta,
		) => {
			if (element) {
				dropColumnsRef.current.set(columnId, { element, meta });
			} else {
				dropColumnsRef.current.delete(columnId);
			}
		},
		[],
	);

	const evaluateDropAtPoint = useCallback(
		(
			clientX: number,
			clientY: number,
			source: CalendarDragSource,
		): CalendarDropTargetPreview | null => {
			let matchedColumnId: string | null = null;
			let matchedColumn: RegisteredDropColumn | null = null;

			for (const [columnId, entry] of dropColumnsRef.current.entries()) {
				const rect = entry.element.getBoundingClientRect();
				if (
					clientX >= rect.left &&
					clientX <= rect.right &&
					clientY >= rect.top &&
					clientY <= rect.bottom
				) {
					matchedColumnId = columnId;
					matchedColumn = entry;
					break;
				}
			}

			if (!matchedColumnId || !matchedColumn) return null;

			const rect = matchedColumn.element.getBoundingClientRect();
			const relativeY = clientY - rect.top - source.pointerOffsetY;
			const rawMinute =
				CALENDAR_START_MINUTE + relativeY / CALENDAR_PX_PER_MINUTE;
			const snappedStart =
				Math.round(rawMinute / CALENDAR_SLOT_STEP_MINUTES) *
				CALENDAR_SLOT_STEP_MINUTES;
			const maxStartMinute = CALENDAR_END_MINUTE - source.durationMinutes;
			const startMinute = Math.max(
				CALENDAR_START_MINUTE,
				Math.min(maxStartMinute, snappedStart),
			);
			const endMinute = startMinute + source.durationMinutes;

			const { meta } = matchedColumn;
			const targetVetId =
				meta.kind === "day" && !meta.isAllVetsColumn
					? meta.veterinarianId
					: source.appointment.veterinarianId;

			const board = boardEvalRef.current;
			const evaluation = evaluateSlotAvailability({
				appointmentDate: meta.appointmentDate,
				startMinuteOfDay: startMinute,
				endMinuteOfDay: endMinute,
				veterinarianId: targetVetId,
				petId: source.appointment.petId,
				petStatus: source.appointment.petStatus,
				appointmentType: source.appointment.appointmentType,
				ignoreAppointmentId: source.appointment.appointmentId,
				businessHours: board.businessHours,
				closures: board.closures,
				workSchedules: board.workSchedules,
				approvedLeaves: board.approvedLeaves,
				scheduleExceptions: board.scheduleExceptions,
				appointments: board.appointments,
			});

			return {
				columnId: matchedColumnId,
				appointmentDate: meta.appointmentDate,
				veterinarianId: targetVetId,
				startMinute,
				endMinute,
				isValid: evaluation.isAvailable,
				reason: evaluation.hardConflicts[0]?.message ?? null,
			};
		},
		[],
	);

	const startPointerDrag = useCallback(
		(
			event: ReactPointerEvent<HTMLElement>,
			appointment: AppointmentItemDto,
		) => {
			if (event.pointerType === "mouse" && event.button !== 0) return;
			const allowed = getAllowedAppointmentActions(appointment);
			if (!allowed.canDrag) return;

			const cardRect = event.currentTarget.getBoundingClientRect();
			const pointerOffsetY = Math.max(
				0,
				Math.min(cardRect.height, event.clientY - cardRect.top),
			);
			const origStartMinute = getBangkokMinuteOfDay(
				appointment.scheduledStartAt,
			);
			const origEndMinute = getBangkokMinuteOfDay(appointment.scheduledEndAt);
			const durationMinutes = Math.max(15, origEndMinute - origStartMinute);

			pendingSessionRef.current = {
				source: {
					appointment,
					durationMinutes,
					pointerOffsetY,
				},
				startX: event.clientX,
				startY: event.clientY,
			};
		},
		[],
	);

	useEffect(() => {
		const handlePointerMove = (event: PointerEvent) => {
			const pending = pendingSessionRef.current;
			const currentActive = activeDragRef.current;

			if (!currentActive && pending) {
				const dx = event.clientX - pending.startX;
				const dy = event.clientY - pending.startY;
				if (Math.hypot(dx, dy) < DRAG_ACTIVATION_DISTANCE_PX) {
					return;
				}
				suppressNextClickRef.current = true;
				setActiveDrag(pending.source);
				setGhostPosition({ x: event.clientX, y: event.clientY });
				setDropTargetPreview(
					evaluateDropAtPoint(event.clientX, event.clientY, pending.source),
				);
				return;
			}

			if (currentActive) {
				setGhostPosition({ x: event.clientX, y: event.clientY });
				setDropTargetPreview(
					evaluateDropAtPoint(event.clientX, event.clientY, currentActive),
				);
			}
		};

		const handlePointerEnd = () => {
			const currentActive = activeDragRef.current;
			const preview = dropTargetPreviewRef.current;
			pendingSessionRef.current = null;

			if (!currentActive) return;

			setActiveDrag(null);
			setGhostPosition(null);
			setDropTargetPreview(null);

			if (suppressTimerRef.current !== null) {
				window.clearTimeout(suppressTimerRef.current);
			}
			suppressTimerRef.current = window.setTimeout(() => {
				suppressNextClickRef.current = false;
			}, 150);

			if (!preview) return;

			if (!preview.isValid) {
				toast.add({
					title: "ไม่สามารถเลื่อนนัดไปยังช่วงเวลานี้ได้",
					description:
						preview.reason ?? "ช่วงเวลาปลายทางติดนัดหมายอื่นหรือเวลาปิดทำการ",
					type: "warning",
				});
				return;
			}

			const apt = currentActive.appointment;
			const origStart = getBangkokMinuteOfDay(apt.scheduledStartAt);
			const origEnd = getBangkokMinuteOfDay(apt.scheduledEndAt);

			const isUnchanged =
				preview.appointmentDate === apt.appointmentDate &&
				preview.startMinute === origStart &&
				preview.veterinarianId === apt.veterinarianId;

			if (isUnchanged) return;

			setPendingReschedule({
				appointmentId: apt.appointmentId,
				appointmentNumber: apt.appointmentNumber,
				petName: apt.petName,
				ownerName: apt.ownerName,
				wasConfirmed: apt.bookingStatus === "CONFIRMED",
				hasConsent: apt.ownerAppointmentConsent,
				originalDate: apt.appointmentDate,
				originalStartMinute: origStart,
				originalEndMinute: origEnd,
				originalVeterinarianId: apt.veterinarianId,
				newDate: preview.appointmentDate,
				newStartMinute: preview.startMinute,
				newEndMinute: preview.endMinute,
				newVeterinarianId: preview.veterinarianId,
			});
		};

		window.addEventListener("pointermove", handlePointerMove);
		window.addEventListener("pointerup", handlePointerEnd);
		window.addEventListener("pointercancel", handlePointerEnd);

		return () => {
			window.removeEventListener("pointermove", handlePointerMove);
			window.removeEventListener("pointerup", handlePointerEnd);
			window.removeEventListener("pointercancel", handlePointerEnd);
			if (suppressTimerRef.current !== null) {
				window.clearTimeout(suppressTimerRef.current);
			}
		};
	}, [evaluateDropAtPoint]);

	const consumeSuppressedClick = useCallback(() => {
		if (!suppressNextClickRef.current) return false;
		suppressNextClickRef.current = false;
		return true;
	}, []);

	const closeRescheduleDialog = useCallback(() => {
		setPendingReschedule(null);
	}, []);

	const value = useMemo<AppointmentDndContextValue>(
		() => ({
			activeDrag,
			ghostPosition,
			dropTargetPreview,
			pendingReschedule,
			closeRescheduleDialog,
			registerDropColumn,
			startPointerDrag,
			consumeSuppressedClick,
		}),
		[
			activeDrag,
			closeRescheduleDialog,
			consumeSuppressedClick,
			dropTargetPreview,
			ghostPosition,
			pendingReschedule,
			registerDropColumn,
			startPointerDrag,
		],
	);

	return (
		<AppointmentDndContext.Provider value={value}>
			{children}
		</AppointmentDndContext.Provider>
	);
}

export function useAppointmentDndContext() {
	const context = useContext(AppointmentDndContext);
	if (!context) {
		throw new Error(
			"useAppointmentDndContext must be used within AppointmentDndProvider",
		);
	}
	return context;
}

export function formatDropPreviewRange(
	startMinute: number,
	endMinute: number,
): string {
	return `${formatMinutesToHhMm(startMinute)} - ${formatMinutesToHhMm(endMinute)} น.`;
}
