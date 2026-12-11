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
import type { CalendarDragTarget } from "#/client/features/appointments-old/models/appointments.model";
import {
	CALENDAR_END_MINUTE,
	CALENDAR_PX_PER_MINUTE,
	CALENDAR_START_MINUTE,
	snapMinutesToSlot,
} from "#/client/features/appointments-old/models/appointments-calendar.helpers";
import type { SlotAvailabilityEvaluation } from "#/client/shared/helpers/appointment-slot-availability.helper";
import { evaluateSlotAvailability } from "#/client/shared/helpers/appointment-slot-availability.helper";
import {
	buildBangkokIsoDateTime,
	getBangkokMinuteOfDay,
} from "#/client/shared/helpers/bangkok-time.helper";
import { toast } from "#/client/shared/shadcn/components/ui/toast";
import type { AppointmentItemDto } from "#/shared/schemas/appointments-old.schema";
import { useAppointmentsOverlaysContext } from "./appointments-overlays.context";
import { useAppointmentsWorkspaceContext } from "./appointments-workspace.context";

export interface RegisteredDropColumn {
	columnId: string;
	element: HTMLElement;
	appointmentDate: string;
	veterinarianId: number | null;
	keepSourceVeterinarian: boolean;
}

export interface ActiveDragPreview {
	appointment: AppointmentItemDto;
	targetColumnId: string;
	target: CalendarDragTarget;
	evaluation: SlotAvailabilityEvaluation;
}

interface PointerSessionState {
	appointment: AppointmentItemDto;
	originColumnId: string;
	startClientX: number;
	startClientY: number;
	pointerOffsetMinutes: number;
	durationMinutes: number;
	hasCrossedThreshold: boolean;
}

export interface CalendarDndContextValue {
	activeDrag: ActiveDragPreview | null;
	suppressNextClickRef: React.RefObject<boolean>;
	registerDropColumn: (column: RegisteredDropColumn) => () => void;
	startPointerDrag: (params: {
		appointment: AppointmentItemDto;
		originColumnId: string;
		clientX: number;
		clientY: number;
		columnRectTop: number;
	}) => void;
}

const CalendarDndContext = createContext<CalendarDndContextValue | null>(null);

const DRAG_ACTIVATION_DISTANCE_PX = 6;

export function CalendarDndProvider({ children }: { children: ReactNode }) {
	const {
		pets,
		appointments,
		businessHours,
		closures,
		workSchedules,
		approvedLeaves,
		scheduleExceptions,
	} = useAppointmentsWorkspaceContext();
	const { openRescheduleConfirm } = useAppointmentsOverlaysContext();

	const dropColumnsRef = useRef<Map<string, RegisteredDropColumn>>(new Map());
	const sessionRef = useRef<PointerSessionState | null>(null);
	const activeDragRef = useRef<ActiveDragPreview | null>(null);
	const suppressNextClickRef = useRef(false);

	const [activeDrag, setActiveDrag] = useState<ActiveDragPreview | null>(null);
	activeDragRef.current = activeDrag;

	const registerDropColumn = useCallback((column: RegisteredDropColumn) => {
		dropColumnsRef.current.set(column.columnId, column);
		return () => {
			dropColumnsRef.current.delete(column.columnId);
		};
	}, []);

	const computePreviewAtPoint = useCallback(
		(
			session: PointerSessionState,
			clientX: number,
			clientY: number,
		): ActiveDragPreview | null => {
			let matchedColumn: RegisteredDropColumn | null = null;
			for (const col of dropColumnsRef.current.values()) {
				const rect = col.element.getBoundingClientRect();
				if (clientX >= rect.left && clientX <= rect.right) {
					matchedColumn = col;
					break;
				}
			}
			if (!matchedColumn) {
				matchedColumn =
					dropColumnsRef.current.get(session.originColumnId) ?? null;
			}
			if (!matchedColumn) return null;

			const colRect = matchedColumn.element.getBoundingClientRect();
			const relativeY = clientY - colRect.top;
			const rawStartMinute =
				CALENDAR_START_MINUTE +
				relativeY / CALENDAR_PX_PER_MINUTE -
				session.pointerOffsetMinutes;

			const snappedStart = Math.max(
				CALENDAR_START_MINUTE,
				Math.min(
					CALENDAR_END_MINUTE - session.durationMinutes,
					snapMinutesToSlot(rawStartMinute),
				),
			);
			const snappedEnd = snappedStart + session.durationMinutes;

			const targetVeterinarianId = matchedColumn.keepSourceVeterinarian
				? session.appointment.veterinarianId
				: matchedColumn.veterinarianId;

			const petRecord = pets.find(
				(item) => item.petId === session.appointment.petId,
			);

			const evaluation = evaluateSlotAvailability({
				appointmentDate: matchedColumn.appointmentDate,
				startMinuteOfDay: snappedStart,
				endMinuteOfDay: snappedEnd,
				veterinarianId: targetVeterinarianId,
				petId: session.appointment.petId,
				petStatus: petRecord?.status ?? session.appointment.petStatus,
				appointmentType: session.appointment.appointmentType,
				ignoreAppointmentId: session.appointment.appointmentId,
				businessHours,
				closures,
				workSchedules,
				approvedLeaves,
				scheduleExceptions,
				appointments,
			});

			return {
				appointment: session.appointment,
				targetColumnId: matchedColumn.columnId,
				target: {
					appointmentDate: matchedColumn.appointmentDate,
					veterinarianId: targetVeterinarianId,
					startMinuteOfDay: snappedStart,
					endMinuteOfDay: snappedEnd,
				},
				evaluation,
			};
		},
		[
			appointments,
			approvedLeaves,
			businessHours,
			closures,
			pets,
			scheduleExceptions,
			workSchedules,
		],
	);

	const startPointerDrag = useCallback(
		(params: {
			appointment: AppointmentItemDto;
			originColumnId: string;
			clientX: number;
			clientY: number;
			columnRectTop: number;
		}) => {
			const startMinute = getBangkokMinuteOfDay(
				params.appointment.scheduledStartAt,
			);
			const endMinute = Math.max(
				startMinute + 15,
				getBangkokMinuteOfDay(params.appointment.scheduledEndAt),
			);
			const durationMinutes = endMinute - startMinute;
			const pointerMinute =
				CALENDAR_START_MINUTE +
				(params.clientY - params.columnRectTop) / CALENDAR_PX_PER_MINUTE;
			const pointerOffsetMinutes = Math.max(
				0,
				Math.min(durationMinutes - 15, pointerMinute - startMinute),
			);

			sessionRef.current = {
				appointment: params.appointment,
				originColumnId: params.originColumnId,
				startClientX: params.clientX,
				startClientY: params.clientY,
				pointerOffsetMinutes,
				durationMinutes,
				hasCrossedThreshold: false,
			};
		},
		[],
	);

	useEffect(() => {
		const handlePointerMove = (event: PointerEvent) => {
			const session = sessionRef.current;
			if (!session) return;

			if (!session.hasCrossedThreshold) {
				const dx = event.clientX - session.startClientX;
				const dy = event.clientY - session.startClientY;
				if (Math.hypot(dx, dy) < DRAG_ACTIVATION_DISTANCE_PX) {
					return;
				}
				session.hasCrossedThreshold = true;
				suppressNextClickRef.current = true;
			}

			const preview = computePreviewAtPoint(
				session,
				event.clientX,
				event.clientY,
			);
			if (preview) {
				setActiveDrag(preview);
			}
		};

		const handlePointerUp = () => {
			const session = sessionRef.current;
			const finalPreview = activeDragRef.current;
			sessionRef.current = null;
			setActiveDrag(null);

			if (!session?.hasCrossedThreshold || !finalPreview) {
				suppressNextClickRef.current = false;
				return;
			}

			requestAnimationFrame(() => {
				suppressNextClickRef.current = false;
			});

			const originalStart = getBangkokMinuteOfDay(
				session.appointment.scheduledStartAt,
			);
			const isSameSlot =
				finalPreview.target.appointmentDate ===
					session.appointment.appointmentDate &&
				finalPreview.target.veterinarianId ===
					session.appointment.veterinarianId &&
				finalPreview.target.startMinuteOfDay === originalStart;

			if (isSameSlot) {
				return;
			}

			if (!finalPreview.evaluation.isAvailable) {
				toast.add({
					title: "ไม่สามารถย้ายนัดหมายมาช่วงเวลานี้ได้",
					description:
						finalPreview.evaluation.hardConflicts[0]?.message ??
						"ช่วงเวลาปลายทางไม่พร้อมให้บริการ",
					type: "warning",
				});
				return;
			}

			openRescheduleConfirm({
				appointment: session.appointment,
				targetDate: finalPreview.target.appointmentDate,
				targetStartAt: buildBangkokIsoDateTime(
					finalPreview.target.appointmentDate,
					finalPreview.target.startMinuteOfDay,
				),
				targetEndAt: buildBangkokIsoDateTime(
					finalPreview.target.appointmentDate,
					finalPreview.target.endMinuteOfDay,
				),
				targetVeterinarianId: finalPreview.target.veterinarianId,
				source: "DND",
			});
		};

		window.addEventListener("pointermove", handlePointerMove);
		window.addEventListener("pointerup", handlePointerUp);
		window.addEventListener("pointercancel", handlePointerUp);
		return () => {
			window.removeEventListener("pointermove", handlePointerMove);
			window.removeEventListener("pointerup", handlePointerUp);
			window.removeEventListener("pointercancel", handlePointerUp);
		};
	}, [computePreviewAtPoint, openRescheduleConfirm]);

	const value = useMemo<CalendarDndContextValue>(
		() => ({
			activeDrag,
			suppressNextClickRef,
			registerDropColumn,
			startPointerDrag,
		}),
		[activeDrag, registerDropColumn, startPointerDrag],
	);

	return (
		<CalendarDndContext.Provider value={value}>
			{children}
		</CalendarDndContext.Provider>
	);
}

export function useCalendarDndContext(): CalendarDndContextValue {
	const context = useContext(CalendarDndContext);
	if (!context) {
		throw new Error(
			"useCalendarDndContext must be used inside <CalendarDndProvider>",
		);
	}
	return context;
}
