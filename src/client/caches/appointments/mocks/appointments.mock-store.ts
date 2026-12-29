import { getCoreClosuresSnapshot } from "#/client/caches/core/mocks/core.mock-store";
import { getEmployeeRosterSnapshotSync } from "#/client/caches/employees/mocks/employees.mock-store";
import type { RealPatientHydrationMap } from "#/client/caches/shared/real-patient-hydration";
import {
	getActivePatientHydration,
	registerPatientHydrationListener,
} from "#/client/caches/shared/real-patient-hydration";
import {
	evaluateScheduleExceptionCandidate,
	evaluateSlotAvailability,
} from "#/client/shared/helpers/appointment-slot-availability.helper";
import { getBangkokMinuteOfDay } from "#/client/shared/helpers/bangkok-time.helper";
import { getTodayBangkokIsoDate } from "#/shared/helpers/bangkok-date.helper";
import type {
	AppointmentBookingStatusDto,
	AppointmentFollowUpTypeDto,
	AppointmentReminderChannelDto,
	AppointmentReminderTypeDto,
} from "#/shared/schemas/appointments/appointment-enums.schema";
import type {
	AppointmentServiceInput,
	CancelAppointmentInput,
	CancelFollowUpInput,
	CancelScheduleExceptionInput,
	CreateAppointmentInput,
	CreateAppointmentReminderInput,
	CreateScheduleExceptionInput,
	MarkNoShowInput,
	ReassignAppointmentVetInput,
	RecordFollowUpContactInput,
	RecordVaccinePlanContactInput,
	RescheduleAppointmentInput,
	SkipVaccinePlanInput,
	UpdateAppointmentConfirmationInput,
	UpdateAppointmentInput,
} from "#/shared/schemas/appointments/appointment-inputs.schema";
import {
	cancelAppointmentInputSchema,
	cancelFollowUpInputSchema,
	cancelScheduleExceptionInputSchema,
	createAppointmentInputSchema,
	createAppointmentReminderInputSchema,
	createScheduleExceptionInputSchema,
	markNoShowInputSchema,
	reassignAppointmentVetInputSchema,
	recordFollowUpContactInputSchema,
	recordVaccinePlanContactInputSchema,
	rescheduleAppointmentInputSchema,
	skipVaccinePlanInputSchema,
	updateAppointmentConfirmationInputSchema,
	updateAppointmentInputSchema,
} from "#/shared/schemas/appointments/appointment-inputs.schema";
import type {
	AppointmentBoardResponse,
	AppointmentItemDto,
	AppointmentMutationResponse,
	AppointmentReminderItemDto,
	AppointmentServiceSnapshotDto,
	FollowUpMutationResponse,
	RecallFollowUpItemDto,
	RecallVaccinePlanItemDto,
	ScheduleExceptionMutationResponse,
	VaccinePlanMutationResponse,
	VeterinarianScheduleExceptionDto,
} from "#/shared/schemas/appointments/appointment-responses.schema";
import type { CoreSpeciesGroupDto } from "#/shared/schemas/core/core-enums.schema";
import type { ClinicBusinessHourDto } from "#/shared/schemas/core/core-responses.schema";
import type { PetStatusDto } from "#/shared/schemas/pets/pet-enums.schema";
import type { PetVaccinePlanDto } from "#/shared/schemas/pets/pet-responses.schema";
import {
	APPOINTMENT_MOCK_STAFF_ACTOR_NAME,
	createInitialAppointmentBoardData,
	SEED_APPOINTMENT_FALLBACK_SERVICE_CATALOGS,
} from "./appointments.mock-seed";

interface AppointmentsMockState {
	board: AppointmentBoardResponse;
	nextAppointmentId: number;
	nextAppointmentSeq: number;
	nextReminderId: number;
	nextExceptionId: number;
	nextFollowUpId: number;
}

function getBangkokNowIso(): string {
	const parts = new Intl.DateTimeFormat("en-CA", {
		timeZone: "Asia/Bangkok",
		year: "numeric",
		month: "2-digit",
		day: "2-digit",
		hour: "2-digit",
		minute: "2-digit",
		second: "2-digit",
		hour12: false,
	}).formatToParts(new Date());
	const getPart = (type: string) =>
		parts.find((part) => part.type === type)?.value ?? "00";
	const hour = getPart("hour") === "24" ? "00" : getPart("hour");
	return `${getPart("year")}-${getPart("month")}-${getPart("day")}T${hour}:${getPart("minute")}:${getPart("second")}+07:00`;
}

function formatAppointmentNumber(appointmentDate: string, seq: number): string {
	const monthToken = appointmentDate.replaceAll("-", "").slice(0, 6);
	const letters = ["AP", "BK", "VT", "CL", "RC", "DX", "SX", "HC"] as const;
	const prefix = letters[seq % letters.length] ?? "AP";
	return `APT-${monthToken}-${prefix}${String(seq).padStart(4, "0")}`;
}

function createInitialMockState(): AppointmentsMockState {
	const board = createInitialAppointmentBoardData(getTodayBangkokIsoDate());
	const maxAppointmentId = board.appointments.reduce(
		(max, item) => Math.max(max, item.appointmentId),
		0,
	);
	const maxReminderId = board.reminders.reduce(
		(max, item) => Math.max(max, item.reminderId),
		0,
	);
	const maxExceptionId = board.scheduleExceptions.reduce(
		(max, item) => Math.max(max, item.scheduleExceptionId),
		0,
	);
	const maxFollowUpId = board.followUps.reduce(
		(max, item) => Math.max(max, item.followUpId),
		0,
	);

	return {
		board,
		nextAppointmentId: maxAppointmentId + 1,
		nextAppointmentSeq: 200,
		nextReminderId: maxReminderId + 1,
		nextExceptionId: maxExceptionId + 1,
		nextFollowUpId: maxFollowUpId + 1,
	};
}

let mockState: AppointmentsMockState = createInitialMockState();

type AppointmentsSyncListener = (board: AppointmentBoardResponse) => void;
const appointmentsSyncListeners = new Set<AppointmentsSyncListener>();

export function registerAppointmentsBoardSyncListener(
	listener: AppointmentsSyncListener,
): () => void {
	appointmentsSyncListeners.add(listener);
	return () => {
		appointmentsSyncListeners.delete(listener);
	};
}

function notifyAppointmentsChanged(): void {
	const snapshot = cloneBoard();
	for (const listener of appointmentsSyncListeners) {
		listener(snapshot);
	}
}

function resolveServiceSnapshots(
	services: readonly AppointmentServiceInput[],
	fallbackExisting?: readonly AppointmentServiceSnapshotDto[],
): AppointmentServiceSnapshotDto[] {
	const catalogsById = new Map(
		SEED_APPOINTMENT_FALLBACK_SERVICE_CATALOGS.map((item) => [
			item.serviceCatalogId,
			item,
		]),
	);
	const existingById = new Map(
		(fallbackExisting ?? []).map((item) => [item.serviceCatalogId, item]),
	);

	return services.map((input) => {
		const catalog = catalogsById.get(input.serviceCatalogId);
		if (catalog) {
			return {
				serviceCatalogId: catalog.serviceCatalogId,
				serviceNameSnapshot: catalog.serviceName,
				durationMinutes: input.durationMinutes,
				notes: input.notes ?? null,
			};
		}
		const prev = existingById.get(input.serviceCatalogId);
		if (prev) {
			return {
				...prev,
				durationMinutes: input.durationMinutes,
				notes: input.notes !== undefined ? input.notes : (prev.notes ?? null),
			};
		}
		throw new Error(
			`ไม่พบบริการรหัส #${input.serviceCatalogId} ในทะเบียนบริการกลาง`,
		);
	});
}

function createAutoReminderItem(params: {
	appointment: AppointmentItemDto;
	reminderType: AppointmentReminderTypeDto;
	channel: AppointmentReminderChannelDto;
	messageContent: string;
	nowIso: string;
}): AppointmentReminderItemDto {
	const reminderId = mockState.nextReminderId;
	mockState.nextReminderId += 1;
	const blocked =
		!params.appointment.ownerAppointmentConsent && params.channel !== "PHONE";
	return {
		reminderId,
		appointmentId: params.appointment.appointmentId,
		ownerId: params.appointment.ownerId,
		reminderType: params.reminderType,
		channel: params.channel,
		recipient: `${params.appointment.ownerName} (${params.appointment.petName})`,
		messageContent: params.messageContent,
		scheduledAt: params.nowIso,
		sentAt: blocked ? null : params.nowIso,
		deliveryStatus: blocked ? "BLOCKED_NO_CONSENT" : "SENT",
		sentByName: blocked ? null : APPOINTMENT_MOCK_STAFF_ACTOR_NAME,
		lastError: blocked ? "Owner did not consent to automated reminders" : null,
		createdAt: params.nowIso,
	};
}

function assertEditableAppointmentStatus(
	appointment: AppointmentItemDto,
	actionLabel: string,
	allowNoShow = false,
): void {
	const allowed =
		appointment.bookingStatus === "PENDING_CONFIRMATION" ||
		appointment.bookingStatus === "CONFIRMED" ||
		(allowNoShow && appointment.bookingStatus === "NO_SHOW");
	if (!allowed) {
		throw new Error(
			`ไม่สามารถ${actionLabel}ได้ เนื่องจากนัดหมายอยู่ในสถานะ ${appointment.bookingStatus}`,
		);
	}
}

function cloneBoard(): AppointmentBoardResponse {
	return structuredClone(mockState.board);
}

export function getAppointmentsBoardSnapshotSync(): AppointmentBoardResponse {
	return cloneBoard();
}

export async function getAppointmentsBoardSnapshot(): Promise<AppointmentBoardResponse> {
	return cloneBoard();
}

let isAppointmentsHydrationApplied = false;

function applyHydrationToAppointmentsState(
	hydration: RealPatientHydrationMap,
): void {
	if (isAppointmentsHydrationApplied) return;
	isAppointmentsHydrationApplied = true;
	const nextAppointments = mockState.board.appointments.map((apt) => {
		const patient = hydration.bySourcePetId.get(apt.petId);
		if (!patient) return apt;
		return {
			...apt,
			ownerId: patient.ownerId,
			ownerCode: patient.ownerCode,
			ownerName: patient.ownerName,
			ownerPhone: patient.ownerPhone,
			ownerLineId: patient.ownerLineId,
			ownerEmail: patient.ownerEmail,
			ownerAppointmentConsent: patient.ownerAppointmentConsent,
			petId: patient.petId,
			petCode: patient.petCode,
			petName: patient.petName,
			speciesName: patient.speciesName,
			speciesGroup: patient.speciesGroup,
			breedName: patient.breedName,
			petAgeLabel: patient.petAgeLabel,
			petStatus: patient.petStatus,
		};
	});

	const nextReminders = mockState.board.reminders.map((rem) => {
		const owner = hydration.bySourceOwnerId.get(rem.ownerId);
		if (!owner) return rem;
		return { ...rem, ownerId: owner.ownerId };
	});

	const nextFollowUps = mockState.board.followUps.map((item) => {
		const patient = hydration.bySourcePetId.get(item.petId);
		if (!patient) return item;
		return {
			...item,
			petId: patient.petId,
			petCode: patient.petCode,
			petName: patient.petName,
			speciesName: patient.speciesName,
			speciesGroup: patient.speciesGroup,
			breedName: patient.breedName,
			petStatus: patient.petStatus,
			ownerId: patient.ownerId,
			ownerName: patient.ownerName,
			ownerPhone: patient.ownerPhone,
			ownerAppointmentConsent: patient.ownerAppointmentConsent,
		};
	});

	const nextVaccinePlans = mockState.board.vaccinePlans.map((item) => {
		const patient = hydration.bySourcePetId.get(item.petId);
		if (!patient) return item;
		return {
			...item,
			petId: patient.petId,
			petCode: patient.petCode,
			petName: patient.petName,
			speciesName: patient.speciesName,
			speciesGroup: patient.speciesGroup,
			breedName: patient.breedName,
			petStatus: patient.petStatus,
			ownerId: patient.ownerId,
			ownerName: patient.ownerName,
			ownerPhone: patient.ownerPhone,
			ownerAppointmentConsent: patient.ownerAppointmentConsent,
		};
	});

	mockState.board = {
		...mockState.board,
		appointments: nextAppointments,
		reminders: nextReminders,
		followUps: nextFollowUps,
		vaccinePlans: nextVaccinePlans,
	};
	notifyAppointmentsChanged();
}

registerPatientHydrationListener(applyHydrationToAppointmentsState);

export async function resetAppointmentsMockInStore(): Promise<AppointmentBoardResponse> {
	mockState = createInitialMockState();
	isAppointmentsHydrationApplied = false;
	const activeHydration = getActivePatientHydration();
	if (activeHydration) {
		applyHydrationToAppointmentsState(activeHydration);
	} else {
		notifyAppointmentsChanged();
	}
	return cloneBoard();
}

function assertSlotAvailable(params: {
	appointmentDate: string;
	startIso: string;
	endIso: string;
	veterinarianId: number | null;
	petId: number;
	petStatus?: AppointmentItemDto["petStatus"];
	appointmentType: AppointmentItemDto["appointmentType"];
	ignoreAppointmentId?: number | null;
	businessHours: readonly ClinicBusinessHourDto[] | undefined;
}): void {
	const roster = getEmployeeRosterSnapshotSync();
	const closures = getCoreClosuresSnapshot();
	const evaluation = evaluateSlotAvailability({
		appointmentDate: params.appointmentDate,
		startMinuteOfDay: getBangkokMinuteOfDay(params.startIso),
		endMinuteOfDay: getBangkokMinuteOfDay(params.endIso),
		veterinarianId: params.veterinarianId,
		petId: params.petId,
		petStatus: params.petStatus,
		appointmentType: params.appointmentType,
		ignoreAppointmentId: params.ignoreAppointmentId,
		businessHours: params.businessHours,
		closures,
		workSchedules: roster.workSchedules,
		approvedLeaves: roster.staffLeaves,
		scheduleExceptions: mockState.board.scheduleExceptions,
		appointments: mockState.board.appointments,
	});
	if (!evaluation.isAvailable) {
		throw new Error(
			evaluation.hardConflicts[0]?.message ?? "ช่วงเวลาที่เลือกไม่ว่าง",
		);
	}
}

export async function createAppointmentInStore(
	rawInput: CreateAppointmentInput,
	businessHours?: readonly ClinicBusinessHourDto[],
): Promise<AppointmentMutationResponse> {
	const parsed = createAppointmentInputSchema.parse(rawInput);

	assertSlotAvailable({
		appointmentDate: parsed.appointmentDate,
		startIso: parsed.scheduledStartAt,
		endIso: parsed.scheduledEndAt,
		veterinarianId: parsed.veterinarianId,
		petId: parsed.petId,
		petStatus: parsed.patientSnapshot?.petStatus ?? "ACTIVE",
		appointmentType: parsed.appointmentType,
		businessHours,
	});

	const nowIso = getBangkokNowIso();
	const appointmentId = mockState.nextAppointmentId;
	const seq = mockState.nextAppointmentSeq;
	const appointmentNumber = formatAppointmentNumber(
		parsed.appointmentDate,
		seq,
	);
	mockState.nextAppointmentId += 1;
	mockState.nextAppointmentSeq += 1;

	const existingMatch = mockState.board.appointments.find(
		(item) => item.petId === parsed.petId,
	);
	const snap = parsed.patientSnapshot;

	const resolvedServices = resolveServiceSnapshots(parsed.services);

	const created: AppointmentItemDto = {
		appointmentId,
		appointmentNumber,
		rescheduledFromAppointmentId: null,
		rescheduledFromAppointmentNumber: null,
		rescheduledToAppointmentId: null,
		rescheduledToAppointmentNumber: null,
		ownerId: parsed.ownerId,
		ownerCode:
			snap?.ownerCode ?? existingMatch?.ownerCode ?? `OWN-${parsed.ownerId}`,
		ownerName:
			snap?.ownerName ??
			existingMatch?.ownerName ??
			`เจ้าของ #${parsed.ownerId}`,
		ownerPhone: snap?.ownerPhone ?? existingMatch?.ownerPhone ?? "-",
		ownerLineId: snap?.ownerLineId ?? existingMatch?.ownerLineId ?? null,
		ownerEmail: snap?.ownerEmail ?? existingMatch?.ownerEmail ?? null,
		ownerAppointmentConsent:
			snap?.ownerAppointmentConsent ??
			existingMatch?.ownerAppointmentConsent ??
			true,
		petId: parsed.petId,
		petCode: snap?.petCode ?? existingMatch?.petCode ?? `PET-${parsed.petId}`,
		petName:
			snap?.petName ?? existingMatch?.petName ?? `สัตว์เลี้ยง #${parsed.petId}`,
		speciesName: snap?.speciesName ?? existingMatch?.speciesName ?? "สุนัข",
		speciesGroup: snap?.speciesGroup ?? existingMatch?.speciesGroup ?? "CANINE",
		breedName: snap?.breedName ?? existingMatch?.breedName ?? "-",
		petAgeLabel: snap?.petAgeLabel ?? existingMatch?.petAgeLabel ?? "-",
		petStatus: snap?.petStatus ?? existingMatch?.petStatus ?? "ACTIVE",
		petTemperament:
			snap?.petTemperament ?? existingMatch?.petTemperament ?? "DOCILE",
		appointmentType: parsed.appointmentType,
		appointmentDate: parsed.appointmentDate,
		scheduledStartAt: parsed.scheduledStartAt,
		scheduledEndAt: parsed.scheduledEndAt,
		veterinarianId: parsed.veterinarianId,
		appointmentReason: parsed.appointmentReason,
		bookingChannel: parsed.bookingChannel,
		bookingStatus: parsed.confirmImmediately
			? "CONFIRMED"
			: "PENDING_CONFIRMATION",
		internalNotes: parsed.internalNotes,
		confirmationStatus: parsed.confirmImmediately ? "CONFIRMED" : "PENDING",
		confirmedAt: parsed.confirmImmediately ? nowIso : null,
		cancellationType: null,
		cancellationReason: null,
		cancelledAt: null,
		cancelledByName: null,
		noShowMarkedAt: null,
		noShowNotes: null,
		services: resolvedServices,
		linkedQueueEntryId: null,
		linkedQueueNumber: null,
		linkedFollowUpId: parsed.linkedFollowUpId,
		linkedVaccinePlanId: parsed.linkedVaccinePlanId,
		createdAt: nowIso,
		updatedAt: nowIso,
	};

	mockState.board = {
		...mockState.board,
		appointments: [...mockState.board.appointments, created],
		followUps:
			parsed.linkedFollowUpId === null
				? mockState.board.followUps
				: mockState.board.followUps.map((item) =>
						item.followUpId === parsed.linkedFollowUpId
							? {
									...item,
									status: "SCHEDULED",
									linkedAppointmentId: created.appointmentId,
									linkedAppointmentNumber: created.appointmentNumber,
								}
							: item,
					),
		vaccinePlans:
			parsed.linkedVaccinePlanId === null
				? mockState.board.vaccinePlans
				: mockState.board.vaccinePlans.map((item) =>
						item.vaccinationPlanId === parsed.linkedVaccinePlanId
							? {
									...item,
									linkedAppointmentId: created.appointmentId,
									linkedAppointmentNumber: created.appointmentNumber,
								}
							: item,
					),
	};

	notifyAppointmentsChanged();

	return {
		appointment: structuredClone(created),
		board: cloneBoard(),
	};
}

export async function updateAppointmentInStore(
	rawInput: UpdateAppointmentInput,
	businessHours?: readonly ClinicBusinessHourDto[],
): Promise<AppointmentMutationResponse> {
	const parsed = updateAppointmentInputSchema.parse(rawInput);
	const existing = mockState.board.appointments.find(
		(item) => item.appointmentId === parsed.appointmentId,
	);
	if (!existing) {
		throw new Error("ไม่พบนัดหมายที่ต้องการแก้ไข");
	}
	assertEditableAppointmentStatus(existing, "แก้ไขรายละเอียดนัดหมาย");

	assertSlotAvailable({
		appointmentDate: existing.appointmentDate,
		startIso: existing.scheduledStartAt,
		endIso: existing.scheduledEndAt,
		veterinarianId: parsed.veterinarianId,
		petId: existing.petId,
		petStatus: existing.petStatus,
		appointmentType: parsed.appointmentType,
		ignoreAppointmentId: existing.appointmentId,
		businessHours,
	});

	const resolvedServices = resolveServiceSnapshots(
		parsed.services,
		existing.services,
	);

	const updated: AppointmentItemDto = {
		...existing,
		appointmentType: parsed.appointmentType,
		veterinarianId: parsed.veterinarianId,
		appointmentReason: parsed.appointmentReason,
		bookingChannel: parsed.bookingChannel,
		internalNotes: parsed.internalNotes,
		services: resolvedServices,
		updatedAt: getBangkokNowIso(),
	};

	mockState.board = {
		...mockState.board,
		appointments: mockState.board.appointments.map((item) =>
			item.appointmentId === parsed.appointmentId ? updated : item,
		),
	};

	notifyAppointmentsChanged();

	return {
		appointment: structuredClone(updated),
		board: cloneBoard(),
	};
}

export async function rescheduleAppointmentInStore(
	rawInput: RescheduleAppointmentInput,
	businessHours?: readonly ClinicBusinessHourDto[],
): Promise<AppointmentMutationResponse> {
	const parsed = rescheduleAppointmentInputSchema.parse(rawInput);
	const existing = mockState.board.appointments.find(
		(item) => item.appointmentId === parsed.appointmentId,
	);
	if (!existing) {
		throw new Error("ไม่พบนัดหมายที่ต้องการเลื่อน");
	}
	assertEditableAppointmentStatus(existing, "เลื่อนนัดหมาย", true);

	assertSlotAvailable({
		appointmentDate: parsed.newAppointmentDate,
		startIso: parsed.newScheduledStartAt,
		endIso: parsed.newScheduledEndAt,
		veterinarianId: parsed.newVeterinarianId,
		petId: existing.petId,
		petStatus: existing.petStatus,
		appointmentType: existing.appointmentType,
		ignoreAppointmentId: existing.appointmentId,
		businessHours,
	});

	const nowIso = getBangkokNowIso();
	const newAppointmentId = mockState.nextAppointmentId;
	const seq = mockState.nextAppointmentSeq;
	const newAppointmentNumber = formatAppointmentNumber(
		parsed.newAppointmentDate,
		seq,
	);
	mockState.nextAppointmentId += 1;
	mockState.nextAppointmentSeq += 1;

	const oldUpdated: AppointmentItemDto = {
		...existing,
		bookingStatus: "RESCHEDULED",
		rescheduledToAppointmentId: newAppointmentId,
		rescheduledToAppointmentNumber: newAppointmentNumber,
		updatedAt: nowIso,
	};

	const newAppointment: AppointmentItemDto = {
		...existing,
		appointmentId: newAppointmentId,
		appointmentNumber: newAppointmentNumber,
		rescheduledFromAppointmentId: existing.appointmentId,
		rescheduledFromAppointmentNumber: existing.appointmentNumber,
		rescheduledToAppointmentId: null,
		rescheduledToAppointmentNumber: null,
		appointmentDate: parsed.newAppointmentDate,
		scheduledStartAt: parsed.newScheduledStartAt,
		scheduledEndAt: parsed.newScheduledEndAt,
		veterinarianId: parsed.newVeterinarianId,
		bookingStatus: parsed.resetConfirmationToPending
			? "PENDING_CONFIRMATION"
			: "CONFIRMED",
		confirmationStatus: parsed.resetConfirmationToPending
			? "PENDING"
			: existing.confirmationStatus,
		confirmedAt: parsed.resetConfirmationToPending
			? null
			: existing.confirmedAt,
		internalNotes: parsed.rescheduleNotes
			? `${existing.internalNotes ? `${existing.internalNotes}\n` : ""}เลื่อนนัด: ${parsed.rescheduleNotes}`
			: existing.internalNotes,
		linkedQueueEntryId: null,
		linkedQueueNumber: null,
		noShowMarkedAt: null,
		noShowNotes: null,
		createdAt: nowIso,
		updatedAt: nowIso,
	};

	const autoReminder = parsed.sendReminderUpdate
		? createAutoReminderItem({
				appointment: newAppointment,
				reminderType: "APPOINTMENT_UPDATE",
				channel: parsed.reminderChannel,
				messageContent: `แจ้งเปลี่ยนแปลงนัดหมาย ${newAppointment.appointmentNumber} (${newAppointment.petName}) เป็นวันที่ ${parsed.newAppointmentDate}`,
				nowIso,
			})
		: null;

	mockState.board = {
		...mockState.board,
		appointments: [
			...mockState.board.appointments.map((item) =>
				item.appointmentId === existing.appointmentId ? oldUpdated : item,
			),
			newAppointment,
		],
		reminders: autoReminder
			? [autoReminder, ...mockState.board.reminders]
			: mockState.board.reminders,
		followUps:
			existing.linkedFollowUpId === null
				? mockState.board.followUps
				: mockState.board.followUps.map((item) =>
						item.followUpId === existing.linkedFollowUpId
							? {
									...item,
									linkedAppointmentId: newAppointment.appointmentId,
									linkedAppointmentNumber: newAppointment.appointmentNumber,
								}
							: item,
					),
		vaccinePlans:
			existing.linkedVaccinePlanId === null
				? mockState.board.vaccinePlans
				: mockState.board.vaccinePlans.map((item) =>
						item.vaccinationPlanId === existing.linkedVaccinePlanId
							? {
									...item,
									linkedAppointmentId: newAppointment.appointmentId,
									linkedAppointmentNumber: newAppointment.appointmentNumber,
								}
							: item,
					),
	};

	notifyAppointmentsChanged();

	return {
		appointment: structuredClone(newAppointment),
		board: cloneBoard(),
	};
}

export async function reassignAppointmentVetInStore(
	rawInput: ReassignAppointmentVetInput,
	businessHours?: readonly ClinicBusinessHourDto[],
): Promise<AppointmentMutationResponse> {
	const parsed = reassignAppointmentVetInputSchema.parse(rawInput);
	const existing = mockState.board.appointments.find(
		(item) => item.appointmentId === parsed.appointmentId,
	);
	if (!existing) {
		throw new Error("ไม่พบนัดหมายที่ต้องการมอบหมายสัตวแพทย์ใหม่");
	}
	assertEditableAppointmentStatus(existing, "เปลี่ยนสัตวแพทย์ผู้ตรวจ");

	assertSlotAvailable({
		appointmentDate: existing.appointmentDate,
		startIso: existing.scheduledStartAt,
		endIso: existing.scheduledEndAt,
		veterinarianId: parsed.newVeterinarianId,
		petId: existing.petId,
		petStatus: existing.petStatus,
		appointmentType: existing.appointmentType,
		ignoreAppointmentId: existing.appointmentId,
		businessHours,
	});

	const nowIso = getBangkokNowIso();
	const updated: AppointmentItemDto = {
		...existing,
		veterinarianId: parsed.newVeterinarianId,
		updatedAt: nowIso,
	};

	const autoReminder = parsed.sendNoticeIfConsented
		? createAutoReminderItem({
				appointment: updated,
				reminderType: "APPOINTMENT_UPDATE",
				channel: parsed.noticeChannel,
				messageContent: `แจ้งเปลี่ยนสัตวแพทย์ผู้ตรวจสำหรับนัด ${updated.appointmentNumber} (${updated.petName})${parsed.reason ? `: ${parsed.reason}` : ""}`,
				nowIso,
			})
		: null;

	mockState.board = {
		...mockState.board,
		appointments: mockState.board.appointments.map((item) =>
			item.appointmentId === parsed.appointmentId ? updated : item,
		),
		reminders: autoReminder
			? [autoReminder, ...mockState.board.reminders]
			: mockState.board.reminders,
	};

	notifyAppointmentsChanged();

	return {
		appointment: structuredClone(updated),
		board: cloneBoard(),
	};
}

export async function cancelAppointmentInStore(
	rawInput: CancelAppointmentInput,
): Promise<AppointmentMutationResponse> {
	const parsed = cancelAppointmentInputSchema.parse(rawInput);
	const existing = mockState.board.appointments.find(
		(item) => item.appointmentId === parsed.appointmentId,
	);
	if (!existing) {
		throw new Error("ไม่พบนัดหมายที่ต้องการยกเลิก");
	}
	assertEditableAppointmentStatus(existing, "ยกเลิกนัดหมาย");

	const nowIso = getBangkokNowIso();
	const updated: AppointmentItemDto = {
		...existing,
		bookingStatus: "CANCELLED",
		cancellationType: parsed.cancellationType,
		cancellationReason: parsed.cancellationReason,
		cancelledAt: nowIso,
		cancelledByName: APPOINTMENT_MOCK_STAFF_ACTOR_NAME,
		updatedAt: nowIso,
	};

	const autoReminder = parsed.sendCancellationNotice
		? createAutoReminderItem({
				appointment: updated,
				reminderType: "APPOINTMENT_CANCELLATION",
				channel: parsed.noticeChannel,
				messageContent: `แจ้งยกเลิกนัดหมาย ${updated.appointmentNumber} (${updated.petName}): ${parsed.cancellationReason}`,
				nowIso,
			})
		: null;

	const nextReminders = mockState.board.reminders.map((rem) =>
		rem.appointmentId === existing.appointmentId &&
		rem.deliveryStatus === "PENDING"
			? { ...rem, deliveryStatus: "CANCELLED" as const }
			: rem,
	);

	mockState.board = {
		...mockState.board,
		appointments: mockState.board.appointments.map((item) =>
			item.appointmentId === parsed.appointmentId ? updated : item,
		),
		reminders: autoReminder ? [autoReminder, ...nextReminders] : nextReminders,
		followUps:
			existing.linkedFollowUpId === null
				? mockState.board.followUps
				: mockState.board.followUps.map((item) =>
						item.followUpId === existing.linkedFollowUpId &&
						item.linkedAppointmentId === existing.appointmentId
							? {
									...item,
									status: item.status === "SCHEDULED" ? "PENDING" : item.status,
									linkedAppointmentId: null,
									linkedAppointmentNumber: null,
								}
							: item,
					),
		vaccinePlans:
			existing.linkedVaccinePlanId === null
				? mockState.board.vaccinePlans
				: mockState.board.vaccinePlans.map((item) =>
						item.vaccinationPlanId === existing.linkedVaccinePlanId &&
						item.linkedAppointmentId === existing.appointmentId
							? {
									...item,
									linkedAppointmentId: null,
									linkedAppointmentNumber: null,
								}
							: item,
					),
	};

	notifyAppointmentsChanged();

	return {
		appointment: structuredClone(updated),
		board: cloneBoard(),
	};
}

export async function markNoShowInStore(
	rawInput: MarkNoShowInput,
): Promise<AppointmentMutationResponse> {
	const parsed = markNoShowInputSchema.parse(rawInput);
	const existing = mockState.board.appointments.find(
		(item) => item.appointmentId === parsed.appointmentId,
	);
	if (!existing) {
		throw new Error("ไม่พบนัดหมายที่ต้องการบันทึกไม่มาตามนัด");
	}
	assertEditableAppointmentStatus(existing, "บันทึกไม่มาตามนัด");

	const nowIso = getBangkokNowIso();
	const updated: AppointmentItemDto = {
		...existing,
		bookingStatus: "NO_SHOW",
		noShowMarkedAt: nowIso,
		noShowNotes: parsed.noShowNotes,
		updatedAt: nowIso,
	};

	mockState.board = {
		...mockState.board,
		appointments: mockState.board.appointments.map((item) =>
			item.appointmentId === parsed.appointmentId ? updated : item,
		),
		followUps:
			existing.linkedFollowUpId === null
				? mockState.board.followUps
				: mockState.board.followUps.map((item) =>
						item.followUpId === existing.linkedFollowUpId &&
						item.linkedAppointmentId === existing.appointmentId
							? {
									...item,
									status: item.status === "SCHEDULED" ? "PENDING" : item.status,
									linkedAppointmentId: null,
									linkedAppointmentNumber: null,
								}
							: item,
					),
		vaccinePlans:
			existing.linkedVaccinePlanId === null
				? mockState.board.vaccinePlans
				: mockState.board.vaccinePlans.map((item) =>
						item.vaccinationPlanId === existing.linkedVaccinePlanId &&
						item.linkedAppointmentId === existing.appointmentId
							? {
									...item,
									linkedAppointmentId: null,
									linkedAppointmentNumber: null,
								}
							: item,
					),
	};

	notifyAppointmentsChanged();

	return {
		appointment: structuredClone(updated),
		board: cloneBoard(),
	};
}

export async function updateAppointmentConfirmationInStore(
	rawInput: UpdateAppointmentConfirmationInput,
): Promise<AppointmentMutationResponse> {
	const parsed = updateAppointmentConfirmationInputSchema.parse(rawInput);
	const existing = mockState.board.appointments.find(
		(item) => item.appointmentId === parsed.appointmentId,
	);
	if (!existing) {
		throw new Error("ไม่พบนัดหมายที่ต้องการอัปเดตสถานะยืนยัน");
	}
	assertEditableAppointmentStatus(existing, "อัปเดตสถานะยืนยันนัด");

	const nowIso = getBangkokNowIso();
	const nextBookingStatus =
		parsed.confirmationStatus === "CONFIRMED" &&
		existing.bookingStatus === "PENDING_CONFIRMATION"
			? "CONFIRMED"
			: existing.bookingStatus;

	const updated: AppointmentItemDto = {
		...existing,
		confirmationStatus: parsed.confirmationStatus,
		confirmedAt:
			parsed.confirmationStatus === "CONFIRMED" ? nowIso : existing.confirmedAt,
		bookingStatus: nextBookingStatus,
		updatedAt: nowIso,
	};

	mockState.board = {
		...mockState.board,
		appointments: mockState.board.appointments.map((item) =>
			item.appointmentId === parsed.appointmentId ? updated : item,
		),
	};

	notifyAppointmentsChanged();

	return {
		appointment: structuredClone(updated),
		board: cloneBoard(),
	};
}

export async function createAppointmentReminderInStore(
	rawInput: CreateAppointmentReminderInput,
): Promise<{
	reminder: AppointmentReminderItemDto;
	board: AppointmentBoardResponse;
}> {
	const parsed = createAppointmentReminderInputSchema.parse(rawInput);
	const existing = mockState.board.appointments.find(
		(item) => item.appointmentId === parsed.appointmentId,
	);
	if (!existing) {
		throw new Error("ไม่พบนัดหมายสำหรับส่งแจ้งเตือน");
	}

	const nowIso = getBangkokNowIso();
	const nowMs = Date.parse(nowIso);
	const blocked =
		!existing.ownerAppointmentConsent && parsed.channel !== "PHONE";
	const requestedScheduledAt = parsed.scheduledAt ?? null;
	if (requestedScheduledAt !== null && parsed.channel !== "LINE_OA") {
		throw new Error("การตั้งเวลาส่งล่วงหน้ารองรับเฉพาะช่องทาง LINE OA");
	}
	if (
		requestedScheduledAt !== null &&
		Date.parse(requestedScheduledAt) <= nowMs
	) {
		throw new Error("เวลาที่ตั้งส่งล่วงหน้าต้องเป็นเวลาในอนาคต");
	}

	const isScheduledPending =
		!blocked &&
		requestedScheduledAt !== null &&
		Date.parse(requestedScheduledAt) > nowMs;
	const reminderId = mockState.nextReminderId;
	mockState.nextReminderId += 1;

	const reminder: AppointmentReminderItemDto = {
		reminderId,
		appointmentId: existing.appointmentId,
		ownerId: existing.ownerId,
		reminderType: parsed.reminderType,
		channel: parsed.channel,
		recipient: `${existing.ownerName} (${existing.petName})`,
		messageContent: parsed.messageContent,
		scheduledAt: requestedScheduledAt ?? nowIso,
		sentAt: blocked || isScheduledPending ? null : nowIso,
		deliveryStatus: blocked
			? "BLOCKED_NO_CONSENT"
			: isScheduledPending
				? "PENDING"
				: "SENT",
		sentByName:
			blocked || isScheduledPending ? null : APPOINTMENT_MOCK_STAFF_ACTOR_NAME,
		lastError: blocked ? "Owner did not consent to automated reminders" : null,
		createdAt: nowIso,
	};

	mockState.board = {
		...mockState.board,
		reminders: [reminder, ...mockState.board.reminders],
	};

	return {
		reminder: structuredClone(reminder),
		board: cloneBoard(),
	};
}

export async function createScheduleExceptionInStore(
	rawInput: CreateScheduleExceptionInput,
	businessHours?: readonly ClinicBusinessHourDto[],
): Promise<ScheduleExceptionMutationResponse> {
	const parsed = createScheduleExceptionInputSchema.parse(rawInput);
	const closures = getCoreClosuresSnapshot();
	const roster = getEmployeeRosterSnapshotSync();
	const evaluation = evaluateScheduleExceptionCandidate({
		veterinarianId: parsed.veterinarianId,
		exceptionType: parsed.exceptionType,
		exceptionDate: parsed.exceptionDate,
		startMinuteOfDay: getBangkokMinuteOfDay(parsed.startAt),
		endMinuteOfDay: getBangkokMinuteOfDay(parsed.endAt),
		businessHours,
		closures,
		workSchedules: roster.workSchedules,
		approvedLeaves: roster.staffLeaves,
		scheduleExceptions: mockState.board.scheduleExceptions,
		appointments: mockState.board.appointments,
	});
	if (!evaluation.canSave) {
		throw new Error(
			evaluation.conflicts[0]?.message ?? "ไม่สามารถบันทึกช่วงเวลาพิเศษได้",
		);
	}

	const nowIso = getBangkokNowIso();
	const scheduleExceptionId = mockState.nextExceptionId;
	mockState.nextExceptionId += 1;

	const created: VeterinarianScheduleExceptionDto = {
		scheduleExceptionId,
		veterinarianId: parsed.veterinarianId,
		exceptionType: parsed.exceptionType,
		exceptionDate: parsed.exceptionDate,
		startAt: parsed.startAt,
		endAt: parsed.endAt,
		reason: parsed.reason,
		status: "ACTIVE",
		createdAt: nowIso,
		updatedAt: nowIso,
	};

	mockState.board = {
		...mockState.board,
		scheduleExceptions: [...mockState.board.scheduleExceptions, created],
	};

	return {
		scheduleException: structuredClone(created),
		board: cloneBoard(),
	};
}

export async function cancelScheduleExceptionInStore(
	rawInput: CancelScheduleExceptionInput,
): Promise<ScheduleExceptionMutationResponse> {
	const parsed = cancelScheduleExceptionInputSchema.parse(rawInput);
	const existing = mockState.board.scheduleExceptions.find(
		(item) => item.scheduleExceptionId === parsed.scheduleExceptionId,
	);
	if (!existing) {
		throw new Error("ไม่พบรายการบล็อกเวลาที่ต้องการยกเลิก");
	}
	if (existing.status === "CANCELLED") {
		throw new Error("รายการช่วงเวลาพิเศษนี้ถูกยกเลิกไปแล้ว");
	}

	const updated: VeterinarianScheduleExceptionDto = {
		...existing,
		status: "CANCELLED",
		updatedAt: getBangkokNowIso(),
	};

	mockState.board = {
		...mockState.board,
		scheduleExceptions: mockState.board.scheduleExceptions.map((item) =>
			item.scheduleExceptionId === parsed.scheduleExceptionId ? updated : item,
		),
	};

	return {
		scheduleException: structuredClone(updated),
		board: cloneBoard(),
	};
}

export async function skipVaccinePlanInStore(
	rawInput: SkipVaccinePlanInput,
): Promise<VaccinePlanMutationResponse> {
	const parsed = skipVaccinePlanInputSchema.parse(rawInput);
	const existing = mockState.board.vaccinePlans.find(
		(item) => item.vaccinationPlanId === parsed.vaccinationPlanId,
	);
	if (!existing) {
		throw new Error("ไม่พบแผนวัคซีนหรือป้องกันปรสิตที่ต้องการข้ามรอบ");
	}
	if (
		existing.planStatus === "COMPLETED" ||
		existing.planStatus === "SKIPPED" ||
		existing.planStatus === "CANCELLED"
	) {
		throw new Error("แผนวัคซีนรายการนี้ถูกปิดหรือข้ามรอบไปแล้ว");
	}

	const updated: RecallVaccinePlanItemDto = {
		...existing,
		planStatus: "SKIPPED",
		skipOrCancelReason: parsed.reason,
	};

	mockState.board = {
		...mockState.board,
		vaccinePlans: mockState.board.vaccinePlans.map((item) =>
			item.vaccinationPlanId === parsed.vaccinationPlanId ? updated : item,
		),
	};

	return {
		vaccinePlan: structuredClone(updated),
		board: cloneBoard(),
	};
}

export async function recordVaccinePlanContactInStore(
	rawInput: RecordVaccinePlanContactInput,
): Promise<VaccinePlanMutationResponse> {
	const parsed = recordVaccinePlanContactInputSchema.parse(rawInput);
	const existing = mockState.board.vaccinePlans.find(
		(item) => item.vaccinationPlanId === parsed.vaccinationPlanId,
	);
	if (!existing) {
		throw new Error("ไม่พบแผนวัคซีนหรือป้องกันปรสิตที่ต้องการบันทึกการติดต่อ");
	}

	const updated: RecallVaccinePlanItemDto = {
		...existing,
		contactLogNotes: parsed.note,
	};

	mockState.board = {
		...mockState.board,
		vaccinePlans: mockState.board.vaccinePlans.map((item) =>
			item.vaccinationPlanId === parsed.vaccinationPlanId ? updated : item,
		),
	};

	return {
		vaccinePlan: structuredClone(updated),
		board: cloneBoard(),
	};
}

export async function recordFollowUpContactInStore(
	rawInput: RecordFollowUpContactInput,
): Promise<FollowUpMutationResponse> {
	const parsed = recordFollowUpContactInputSchema.parse(rawInput);
	const existing = mockState.board.followUps.find(
		(item) => item.followUpId === parsed.followUpId,
	);
	if (!existing) {
		throw new Error("ไม่พบรายการติดตามอาการที่ต้องการบันทึกผลการติดต่อ");
	}
	if (existing.status === "CANCELLED") {
		throw new Error("ไม่สามารถบันทึกการติดต่อในรายการที่ยกเลิกแล้ว");
	}

	const nextStatus =
		parsed.markAsCompleted && existing.status === "PENDING"
			? "COMPLETED"
			: existing.status;

	const updated: RecallFollowUpItemDto = {
		...existing,
		status: nextStatus,
		contactLogNotes: parsed.note,
	};

	mockState.board = {
		...mockState.board,
		followUps: mockState.board.followUps.map((item) =>
			item.followUpId === parsed.followUpId ? updated : item,
		),
	};

	return {
		followUp: structuredClone(updated),
		board: cloneBoard(),
	};
}

export async function cancelFollowUpInStore(
	rawInput: CancelFollowUpInput,
): Promise<FollowUpMutationResponse> {
	const parsed = cancelFollowUpInputSchema.parse(rawInput);
	const existing = mockState.board.followUps.find(
		(item) => item.followUpId === parsed.followUpId,
	);
	if (!existing) {
		throw new Error("ไม่พบรายการติดตามอาการที่ต้องการปิดรายการ");
	}
	if (existing.status === "COMPLETED" || existing.status === "CANCELLED") {
		throw new Error("รายการติดตามอาการนี้ถูกปิดไปแล้ว");
	}

	const updated: RecallFollowUpItemDto = {
		...existing,
		status: "CANCELLED",
		contactLogNotes: parsed.reason,
	};

	mockState.board = {
		...mockState.board,
		followUps: mockState.board.followUps.map((item) =>
			item.followUpId === parsed.followUpId ? updated : item,
		),
	};

	return {
		followUp: structuredClone(updated),
		board: cloneBoard(),
	};
}

export function getAppointmentByIdFromStore(
	appointmentId: number,
): AppointmentItemDto | null {
	const found = mockState.board.appointments.find(
		(item) => item.appointmentId === appointmentId,
	);
	return found ? structuredClone(found) : null;
}

export function markAppointmentCheckedInFromQueueInStore(params: {
	appointmentId: number;
	queueEntryId: number;
	queueNumber: string;
	veterinarianId?: number | null;
}): AppointmentItemDto | null {
	const existing = mockState.board.appointments.find(
		(item) => item.appointmentId === params.appointmentId,
	);
	if (!existing) return null;

	const nowIso = getBangkokNowIso();
	const updated: AppointmentItemDto = {
		...existing,
		bookingStatus: "CHECKED_IN",
		confirmationStatus: "CONFIRMED",
		confirmedAt: existing.confirmedAt ?? nowIso,
		veterinarianId:
			params.veterinarianId !== undefined
				? params.veterinarianId
				: existing.veterinarianId,
		linkedQueueEntryId: params.queueEntryId,
		linkedQueueNumber: params.queueNumber,
		updatedAt: nowIso,
	};

	mockState.board = {
		...mockState.board,
		appointments: mockState.board.appointments.map((item) =>
			item.appointmentId === params.appointmentId ? updated : item,
		),
	};

	return structuredClone(updated);
}

export function syncAppointmentNoShowFromQueueInStore(params: {
	appointmentId: number;
	noShowNotes: string | null;
	noShowMarkedAt: string;
}): AppointmentItemDto | null {
	const existing = mockState.board.appointments.find(
		(item) => item.appointmentId === params.appointmentId,
	);
	if (!existing) return null;

	const updated: AppointmentItemDto = {
		...existing,
		bookingStatus: "NO_SHOW",
		noShowMarkedAt: params.noShowMarkedAt,
		noShowNotes: params.noShowNotes,
		updatedAt: params.noShowMarkedAt,
	};

	mockState.board = {
		...mockState.board,
		appointments: mockState.board.appointments.map((item) =>
			item.appointmentId === params.appointmentId ? updated : item,
		),
		followUps:
			existing.linkedFollowUpId === null
				? mockState.board.followUps
				: mockState.board.followUps.map((item) =>
						item.followUpId === existing.linkedFollowUpId &&
						item.linkedAppointmentId === existing.appointmentId
							? {
									...item,
									status: item.status === "SCHEDULED" ? "PENDING" : item.status,
									linkedAppointmentId: null,
									linkedAppointmentNumber: null,
								}
							: item,
					),
		vaccinePlans:
			existing.linkedVaccinePlanId === null
				? mockState.board.vaccinePlans
				: mockState.board.vaccinePlans.map((item) =>
						item.vaccinationPlanId === existing.linkedVaccinePlanId &&
						item.linkedAppointmentId === existing.appointmentId
							? {
									...item,
									linkedAppointmentId: null,
									linkedAppointmentNumber: null,
								}
							: item,
					),
	};

	return structuredClone(updated);
}

export function syncAppointmentStatusFromQueueInStore(params: {
	appointmentId: number;
	bookingStatus: AppointmentBookingStatusDto;
	queueEntryId: number | null;
	queueNumber: string | null;
	veterinarianId?: number | null;
	cancellationReason?: string | null;
}): AppointmentItemDto | null {
	const existing = mockState.board.appointments.find(
		(item) => item.appointmentId === params.appointmentId,
	);
	if (!existing) return null;

	const nowIso = getBangkokNowIso();
	const updated: AppointmentItemDto = {
		...existing,
		bookingStatus: params.bookingStatus,
		linkedQueueEntryId: params.queueEntryId,
		linkedQueueNumber: params.queueNumber,
		veterinarianId:
			params.veterinarianId !== undefined
				? params.veterinarianId
				: existing.veterinarianId,
		...(params.bookingStatus === "CANCELLED"
			? {
					cancellationType: "OWNER_REQUEST" as const,
					cancellationReason: params.cancellationReason ?? "ยกเลิกคิวรับบริการ",
					cancelledAt: nowIso,
					cancelledByName: APPOINTMENT_MOCK_STAFF_ACTOR_NAME,
				}
			: {}),
		updatedAt: nowIso,
	};

	mockState.board = {
		...mockState.board,
		appointments: mockState.board.appointments.map((item) =>
			item.appointmentId === params.appointmentId ? updated : item,
		),
	};

	return structuredClone(updated);
}

export function syncAppointmentPetDeceasedInStore(params: {
	petId: number;
	reason?: string | null;
}): void {
	const nowIso = getBangkokNowIso();
	const cancelReason =
		params.reason?.trim() || "ยกเลิกอัตโนมัติเนื่องจากสัตว์เลี้ยงเสียชีวิต";

	mockState.board = {
		...mockState.board,
		appointments: mockState.board.appointments.map((item) => {
			if (
				item.petId !== params.petId ||
				item.bookingStatus === "COMPLETED" ||
				item.bookingStatus === "CANCELLED" ||
				item.bookingStatus === "NO_SHOW" ||
				item.bookingStatus === "RESCHEDULED"
			) {
				return item;
			}
			return {
				...item,
				bookingStatus: "CANCELLED" as const,
				cancellationType: "OTHER" as const,
				cancellationReason: cancelReason,
				cancelledAt: nowIso,
				cancelledByName: APPOINTMENT_MOCK_STAFF_ACTOR_NAME,
				updatedAt: nowIso,
			};
		}),
		followUps: mockState.board.followUps.map((item) => {
			if (
				item.petId !== params.petId ||
				item.status === "COMPLETED" ||
				item.status === "CANCELLED"
			) {
				return item;
			}
			return {
				...item,
				status: "CANCELLED" as const,
				contactLogNotes: cancelReason,
			};
		}),
		vaccinePlans: mockState.board.vaccinePlans.map((item) => {
			if (
				item.petId !== params.petId ||
				item.planStatus === "COMPLETED" ||
				item.planStatus === "SKIPPED" ||
				item.planStatus === "CANCELLED"
			) {
				return item;
			}
			return {
				...item,
				planStatus: "CANCELLED" as const,
				skipOrCancelReason: cancelReason,
			};
		}),
	};

	notifyAppointmentsChanged();
}

export function syncVaccinePlanStatusFromClinicalInAppointmentStore(params: {
	petId: number;
	vaccinationPlanId?: number;
	itemName: string;
	planStatus: "COMPLETED" | "SKIPPED" | "CANCELLED";
	reason?: string | null;
}): void {
	let matched = false;
	const nextVaccinePlans = mockState.board.vaccinePlans.map((item) => {
		const isDirectIdMatch =
			params.vaccinationPlanId !== undefined &&
			item.vaccinationPlanId === params.vaccinationPlanId;
		const isPetItemFallbackMatch =
			!isDirectIdMatch &&
			item.petId === params.petId &&
			item.itemName === params.itemName &&
			(item.planStatus === "OVERDUE" ||
				item.planStatus === "DUE" ||
				item.planStatus === "PLANNED");

		if (!isDirectIdMatch && !isPetItemFallbackMatch) {
			return item;
		}
		matched = true;
		return {
			...item,
			planStatus: params.planStatus,
			skipOrCancelReason:
				params.planStatus === "SKIPPED" || params.planStatus === "CANCELLED"
					? (params.reason ?? item.skipOrCancelReason)
					: item.skipOrCancelReason,
		};
	});

	if (!matched) {
		return;
	}

	mockState.board = {
		...mockState.board,
		vaccinePlans: nextVaccinePlans,
	};

	notifyAppointmentsChanged();
}

export function upsertVaccinePlanFromClinicalInAppointmentStore(params: {
	plan: PetVaccinePlanDto;
	party: {
		petId: number;
		petCode: string;
		petName: string;
		speciesName: string;
		speciesGroup: CoreSpeciesGroupDto;
		breedName: string;
		petStatus: PetStatusDto;
		ownerId: number;
		ownerName: string;
		ownerPhone: string | null;
	};
}): void {
	const existingIndex = mockState.board.vaccinePlans.findIndex(
		(item) => item.vaccinationPlanId === params.plan.planId,
	);
	const normalizedPhone = params.party.ownerPhone?.trim() || "ไม่ระบุเบอร์โทร";

	const mappedItem: RecallVaccinePlanItemDto = {
		petId: params.party.petId,
		petCode: params.party.petCode,
		petName: params.party.petName,
		speciesName: params.party.speciesName,
		speciesGroup: params.party.speciesGroup,
		breedName: params.party.breedName,
		petStatus: params.party.petStatus,
		ownerId: params.party.ownerId,
		ownerName: params.party.ownerName,
		ownerPhone: normalizedPhone,
		ownerAppointmentConsent: true,
		linkedAppointmentId: params.plan.linkedAppointment?.appointmentId ?? null,
		linkedAppointmentNumber:
			params.plan.linkedAppointment?.appointmentCode ?? null,
		contactLogNotes: null,
		vaccinationPlanId: params.plan.planId,
		category: params.plan.category,
		itemName: params.plan.itemName,
		doseSequence: params.plan.doseSequence,
		targetDiseases: params.plan.targetDiseases,
		plannedDueDate: params.plan.plannedDueDate,
		earliestValidDate: params.plan.earliestValidDate,
		latestValidDate: params.plan.latestValidDate,
		planStatus: params.plan.planStatus,
		skipOrCancelReason: params.plan.skipOrCancelReason,
		plannedByName: params.plan.plannedByName,
	};

	const nextPlans =
		existingIndex >= 0
			? mockState.board.vaccinePlans.map((item, idx) =>
					idx === existingIndex ? mappedItem : item,
				)
			: [mappedItem, ...mockState.board.vaccinePlans];

	mockState.board = {
		...mockState.board,
		vaccinePlans: nextPlans,
	};

	notifyAppointmentsChanged();
}

export function upsertFollowUpFromClinicalInAppointmentStore(params: {
	encounterId: number;
	encounterNumber: string;
	veterinarianId: number | null;
	followUpType: AppointmentFollowUpTypeDto;
	recommendedDate: string;
	reason: string;
	createdByName: string;
	party: {
		petId: number;
		petCode: string;
		petName: string;
		speciesName: string;
		speciesGroup: CoreSpeciesGroupDto;
		breedName: string;
		petStatus: PetStatusDto;
		ownerId: number;
		ownerName: string;
		ownerPhone: string | null;
	};
}): RecallFollowUpItemDto {
	const existingIndex = mockState.board.followUps.findIndex(
		(item) =>
			item.encounterId === params.encounterId &&
			item.followUpType === params.followUpType &&
			item.status !== "CANCELLED",
	);

	const followUpId =
		existingIndex >= 0
			? (mockState.board.followUps[existingIndex]?.followUpId ??
				mockState.nextFollowUpId)
			: mockState.nextFollowUpId;
	if (existingIndex < 0) {
		mockState.nextFollowUpId += 1;
	}

	const normalizedPhone = params.party.ownerPhone?.trim() || "ไม่ระบุเบอร์โทร";
	const followUp: RecallFollowUpItemDto = {
		followUpId,
		encounterId: params.encounterId,
		encounterNumber: params.encounterNumber,
		veterinarianId: params.veterinarianId,
		followUpType: params.followUpType,
		recommendedDate: params.recommendedDate,
		reason: params.reason,
		status:
			existingIndex >= 0
				? (mockState.board.followUps[existingIndex]?.status ?? "PENDING")
				: "PENDING",
		createdByName: params.createdByName,
		createdAt:
			existingIndex >= 0
				? (mockState.board.followUps[existingIndex]?.createdAt ??
					getBangkokNowIso())
				: getBangkokNowIso(),
		petId: params.party.petId,
		petCode: params.party.petCode,
		petName: params.party.petName,
		speciesName: params.party.speciesName,
		speciesGroup: params.party.speciesGroup,
		breedName: params.party.breedName,
		petStatus: params.party.petStatus,
		ownerId: params.party.ownerId,
		ownerName: params.party.ownerName,
		ownerPhone: normalizedPhone,
		ownerAppointmentConsent: true,
		linkedAppointmentId:
			existingIndex >= 0
				? (mockState.board.followUps[existingIndex]?.linkedAppointmentId ??
					null)
				: null,
		linkedAppointmentNumber:
			existingIndex >= 0
				? (mockState.board.followUps[existingIndex]?.linkedAppointmentNumber ??
					null)
				: null,
		contactLogNotes:
			existingIndex >= 0
				? (mockState.board.followUps[existingIndex]?.contactLogNotes ?? null)
				: null,
	};

	const nextFollowUps =
		existingIndex >= 0
			? mockState.board.followUps.map((item, idx) =>
					idx === existingIndex ? followUp : item,
				)
			: [followUp, ...mockState.board.followUps];

	mockState.board = {
		...mockState.board,
		followUps: nextFollowUps,
	};

	notifyAppointmentsChanged();
	return structuredClone(followUp);
}

export function completeFollowUpFromClinicalInAppointmentStore(params: {
	followUpId: number;
	completionNotes?: string | null;
}): RecallFollowUpItemDto {
	const existing = mockState.board.followUps.find(
		(item) => item.followUpId === params.followUpId,
	);
	if (!existing) {
		throw new Error("ไม่พบรายการติดตามผลที่ต้องการบันทึกเสร็จสิ้น");
	}
	if (existing.status === "CANCELLED") {
		throw new Error("ไม่สามารถปิดงานรายการติดตามผลที่ถูกยกเลิกไปแล้วได้");
	}
	if (existing.status === "COMPLETED") {
		throw new Error("รายการติดตามผลนี้บันทึกเสร็จสิ้นแล้ว");
	}

	const trimmedNote = params.completionNotes?.trim() || null;
	const updated: RecallFollowUpItemDto = {
		...existing,
		status: "COMPLETED",
		contactLogNotes:
			trimmedNote ?? existing.contactLogNotes ?? "บันทึกติดตามผลเสร็จสิ้นจากห้องตรวจ",
	};

	mockState.board = {
		...mockState.board,
		followUps: mockState.board.followUps.map((item) =>
			item.followUpId === params.followUpId ? updated : item,
		),
	};

	notifyAppointmentsChanged();
	return structuredClone(updated);
}
