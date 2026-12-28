import type {
	CollisionDetection,
	DragEndEvent,
	DragMoveEvent,
	DragOverEvent,
	DragStartEvent,
} from "@dnd-kit/core";
import {
	DndContext,
	DragOverlay,
	KeyboardSensor,
	PointerSensor,
	pointerWithin,
	rectIntersection,
	useSensor,
	useSensors,
} from "@dnd-kit/core";
import type { ReactNode } from "react";
import {
	createContext,
	useCallback,
	useContext,
	useMemo,
	useRef,
	useState,
} from "react";
import { AppointmentDragGhost } from "#/client/features/appointments/components/content/appointment-drag-ghost";
import {
	CALENDAR_PX_PER_MINUTE,
	CALENDAR_SLOT_STEP_MINUTES,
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

const calendarCollisionDetection: CollisionDetection = (args) => {
	const pointerMatches = pointerWithin(args);
	if (pointerMatches.length > 0) {
		return pointerMatches;
	}
	return rectIntersection(args);
};

interface AppointmentDndContextValue {
	activeDrag: CalendarDragSource | null;
	dropTargetPreview: CalendarDropTargetPreview | null;
	pendingReschedule: AppointmentRescheduleDraft | null;
	closeRescheduleDialog: () => void;
}

const AppointmentDndContext = createContext<AppointmentDndContextValue | null>(
	null,
);

function isDropColumnMeta(value: unknown): value is CalendarDropColumnMeta {
	if (!value || typeof value !== "object") return false;
	const candidate = value as Partial<CalendarDropColumnMeta>;
	return candidate.kind === "day" || candidate.kind === "week";
}

export function AppointmentDndProvider({ children }: { children: ReactNode }) {
	const {
		appointments,
		businessHours,
		calendarBounds,
		closures,
		workSchedules,
		approvedLeaves,
		scheduleExceptions,
	} = useAppointmentsBoardData();

	const lastDropKeyRef = useRef<string | null>(null);
	const dropTargetPreviewRef = useRef<CalendarDropTargetPreview | null>(null);

	const [activeDrag, setActiveDrag] = useState<CalendarDragSource | null>(null);
	const [dropTargetPreview, setDropTargetPreview] =
		useState<CalendarDropTargetPreview | null>(null);
	const [pendingReschedule, setPendingReschedule] =
		useState<AppointmentRescheduleDraft | null>(null);

	dropTargetPreviewRef.current = dropTargetPreview;

	const sensors = useSensors(
		useSensor(PointerSensor, {
			activationConstraint: { distance: 6 },
		}),
		useSensor(KeyboardSensor),
	);

	const evaluateDropFromEvent = useCallback(
		(
			event: DragMoveEvent | DragOverEvent | DragEndEvent,
			source: CalendarDragSource,
		): CalendarDropTargetPreview | null => {
			const over = event.over;
			if (!over || !isDropColumnMeta(over.data.current)) {
				lastDropKeyRef.current = null;
				return null;
			}

			const translatedRect = event.active.rect.current.translated;
			const initialRect = event.active.rect.current.initial;
			const activeTop = translatedRect?.top ?? initialRect?.top;
			if (activeTop === undefined) {
				lastDropKeyRef.current = null;
				return null;
			}

			const columnId = String(over.id);
			const meta = over.data.current;
			const relativeY = activeTop - over.rect.top;
			const rawMinute =
				calendarBounds.startMinute + relativeY / CALENDAR_PX_PER_MINUTE;
			const snappedStart =
				Math.round(rawMinute / CALENDAR_SLOT_STEP_MINUTES) *
				CALENDAR_SLOT_STEP_MINUTES;
			const maxStartMinute = calendarBounds.endMinute - source.durationMinutes;
			const startMinute = Math.max(
				calendarBounds.startMinute,
				Math.min(maxStartMinute, snappedStart),
			);
			const endMinute = startMinute + source.durationMinutes;

			const dropKey = `${columnId}:${startMinute}:${endMinute}`;
			if (
				dropKey === lastDropKeyRef.current &&
				dropTargetPreviewRef.current !== null
			) {
				return dropTargetPreviewRef.current;
			}
			lastDropKeyRef.current = dropKey;

			const targetVetId =
				meta.kind === "day" && !meta.isAllVetsColumn
					? meta.veterinarianId
					: source.appointment.veterinarianId;

			const evaluation = evaluateSlotAvailability({
				appointmentDate: meta.appointmentDate,
				startMinuteOfDay: startMinute,
				endMinuteOfDay: endMinute,
				veterinarianId: targetVetId,
				petId: source.appointment.petId,
				petStatus: source.appointment.petStatus,
				appointmentType: source.appointment.appointmentType,
				ignoreAppointmentId: source.appointment.appointmentId,
				businessHours,
				closures,
				workSchedules,
				approvedLeaves,
				scheduleExceptions,
				appointments,
			});

			return {
				columnId,
				appointmentDate: meta.appointmentDate,
				veterinarianId: targetVetId,
				startMinute,
				endMinute,
				isValid: evaluation.isAvailable,
				reason: evaluation.hardConflicts[0]?.message ?? null,
			};
		},
		[
			appointments,
			approvedLeaves,
			businessHours,
			calendarBounds.endMinute,
			calendarBounds.startMinute,
			closures,
			scheduleExceptions,
			workSchedules,
		],
	);

	const handleDragStart = useCallback((event: DragStartEvent) => {
		const data = event.active.data.current as
			| { appointment?: AppointmentItemDto; durationMinutes?: number }
			| undefined;
		const appointment = data?.appointment;
		if (!appointment) return;

		const allowed = getAllowedAppointmentActions(appointment);
		if (!allowed.canDrag) return;

		const origStart = getBangkokMinuteOfDay(appointment.scheduledStartAt);
		const origEnd = getBangkokMinuteOfDay(appointment.scheduledEndAt);
		const durationMinutes =
			data.durationMinutes ?? Math.max(15, origEnd - origStart);

		lastDropKeyRef.current = null;
		setActiveDrag({ appointment, durationMinutes });
	}, []);

	const updatePreviewFromEvent = useCallback(
		(event: DragMoveEvent | DragOverEvent) => {
			if (!activeDrag) return;
			const nextPreview = evaluateDropFromEvent(event, activeDrag);
			if (nextPreview !== dropTargetPreviewRef.current) {
				setDropTargetPreview(nextPreview);
			}
		},
		[activeDrag, evaluateDropFromEvent],
	);

	const clearDragState = useCallback(() => {
		lastDropKeyRef.current = null;
		setActiveDrag(null);
		setDropTargetPreview(null);
	}, []);

	const handleDragEnd = useCallback(
		(event: DragEndEvent) => {
			const currentActive = activeDrag;
			const preview = currentActive
				? (evaluateDropFromEvent(event, currentActive) ??
					dropTargetPreviewRef.current)
				: null;
			clearDragState();

			if (!currentActive || !preview) return;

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
		},
		[activeDrag, clearDragState, evaluateDropFromEvent],
	);

	const closeRescheduleDialog = useCallback(() => {
		setPendingReschedule(null);
	}, []);

	const value = useMemo<AppointmentDndContextValue>(
		() => ({
			activeDrag,
			dropTargetPreview,
			pendingReschedule,
			closeRescheduleDialog,
		}),
		[activeDrag, closeRescheduleDialog, dropTargetPreview, pendingReschedule],
	);

	return (
		<AppointmentDndContext.Provider value={value}>
			<DndContext
				sensors={sensors}
				collisionDetection={calendarCollisionDetection}
				onDragStart={handleDragStart}
				onDragMove={updatePreviewFromEvent}
				onDragOver={updatePreviewFromEvent}
				onDragEnd={handleDragEnd}
				onDragCancel={clearDragState}
			>
				{children}
				<DragOverlay dropAnimation={null}>
					{activeDrag ? <AppointmentDragGhost /> : null}
				</DragOverlay>
			</DndContext>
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
