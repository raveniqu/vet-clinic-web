import {
	syncAppointmentPetDeceasedInStore,
	syncVaccinePlanStatusFromClinicalInAppointmentStore,
	upsertVaccinePlanFromClinicalInAppointmentStore,
} from "#/client/caches/appointments/mocks/appointments.mock-store";
import {
	getCoreCatalogsSnapshot,
	getCorePricesSnapshot,
} from "#/client/caches/core/mocks/core.mock-store";
import { getEmployeeRosterSnapshotSync } from "#/client/caches/employees/mocks/employees.mock-store";
import {
	confirmSafetyAssessmentInAllergyStore,
	createPetAllergyInAllergyStore,
	createPetChronicConditionInAllergyStore,
	createPetMedicalAlertInAllergyStore,
	deactivatePetMedicalAlertInAllergyStore,
	getPetAllergyRecordsSnapshotSync,
	syncPetStatusInAllergyStore,
	updatePetAllergyStatusInAllergyStore,
	updatePetChronicConditionStatusInAllergyStore,
} from "#/client/caches/pets/mocks/pet-allergy-records.mock-store";
import {
	administerVaccineInVaccineStore,
	attachPharmacyDispenseToVaccineRecordInVaccineStore,
	createPetVaccinePlanInVaccineStore,
	getPetVaccineBookSnapshotSync,
	reportAdverseReactionInVaccineStore,
	rollbackVaccineRecordCreationInVaccineStore,
	skipPetVaccinePlanInVaccineStore,
	syncPetStatusInVaccineStore,
} from "#/client/caches/pets/mocks/pet-vaccine-book.mock-store";
import {
	dispenseInClinicVaccineInPharmacyStore,
	getPharmacyProductsSnapshotSync,
	validateInClinicVaccineDispenseInPharmacyStore,
} from "#/client/caches/pharmacy/mocks/pharmacy.mock-store";
import {
	attachLinkedEncounterToQueueEntryInStore,
	getQueueBoardSnapshotSync,
	receiveQueueEntryIntoEncounterInStore,
	registerQueueBoardSyncListener,
	syncQueueEntryFromEncounterCancellationInStore,
	syncQueueEntryFromEncounterStatusInStore,
	syncQueueEntryPetDeceasedInStore,
	syncQueueEntrySafetyFromEncounterInStore,
} from "#/client/caches/queues/mocks/queues.mock-store";
import { resolveDefaultEncounterTypeFromQueue } from "#/shared/helpers/encounter-queue-type.helper";
import type {
	DiagnosticTypeDto,
	EncounterTypeDto,
} from "#/shared/schemas/encounters/encounter-enums.schema";
import {
	DIAGNOSTIC_ORDER_NUMBER_MAX_LENGTH,
	ENCOUNTER_NUMBER_MAX_LENGTH,
} from "#/shared/schemas/encounters/encounter-enums.schema";
import type {
	AddEncounterClinicServiceInput,
	AddEncounterDiagnosisInput,
	AdvanceDiagnosticOrderStatusInput,
	CancelDiagnosticOrderInput,
	CancelEncounterInput,
	CancelEncounterPrescriptionInput,
	CancelEncounterPrescriptionItemInput,
	CloseEncounterInput,
	ConfirmEncounterSafetyInput,
	CreateDiagnosticOrdersInput,
	CreateDirectEmergencyEncounterInput,
	CreateEncounterPrescriptionInput,
	EncounterActorRoleDto,
	EncounterAdministerPetVaccineInput,
	EncounterCreatePetAllergyInput,
	EncounterCreatePetChronicConditionInput,
	EncounterCreatePetMedicalAlertInput,
	EncounterCreatePetVaccinePlanInput,
	EncounterDeactivatePetMedicalAlertInput,
	EncounterListQueryInput,
	EncounterPetNavigationTargetQueryInput,
	EncounterReportVaccineAdverseReactionInput,
	EncounterSkipPetVaccinePlanInput,
	EncounterUpdatePetAllergyStatusInput,
	EncounterUpdatePetChronicConditionStatusInput,
	GetEncounterDocumentsInput,
	MarkPetDeceasedFromEncounterInput,
	PivotEncounterTypeInput,
	ReceiveEncounterFromQueueInput,
	RecordEncounterInClinicMedicationInput,
	RecordVitalSignInput,
	RemoveEncounterClinicServiceInput,
	RemoveEncounterDiagnosisInput,
	RemoveEncounterInClinicMedicationInput,
	ReviewDiagnosticOrderInput,
	SaveClinicalNoteInput,
	SaveDiagnosticOrderResultsInput,
	SetPrimaryEncounterDiagnosisInput,
	ToggleEncounterInClinicMedicationBillableInput,
	TransitionEncounterStatusInput,
} from "#/shared/schemas/encounters/encounter-inputs.schema";
import {
	addEncounterClinicServiceInputSchema,
	addEncounterDiagnosisInputSchema,
	advanceDiagnosticOrderStatusInputSchema,
	cancelDiagnosticOrderInputSchema,
	cancelEncounterInputSchema,
	cancelEncounterPrescriptionInputSchema,
	cancelEncounterPrescriptionItemInputSchema,
	closeEncounterInputSchema,
	confirmEncounterSafetyInputSchema,
	createDiagnosticOrdersInputSchema,
	createDirectEmergencyEncounterInputSchema,
	createEncounterPrescriptionInputSchema,
	encounterAdministerPetVaccineInputSchema,
	encounterCreatePetAllergyInputSchema,
	encounterCreatePetChronicConditionInputSchema,
	encounterCreatePetMedicalAlertInputSchema,
	encounterCreatePetVaccinePlanInputSchema,
	encounterDeactivatePetMedicalAlertInputSchema,
	encounterIdParamSchema,
	encounterListQueryInputSchema,
	encounterPetNavigationTargetQuerySchema,
	encounterReportVaccineAdverseReactionInputSchema,
	encounterSkipPetVaccinePlanInputSchema,
	encounterUpdatePetAllergyStatusInputSchema,
	encounterUpdatePetChronicConditionStatusInputSchema,
	getEncounterDocumentsInputSchema,
	markPetDeceasedFromEncounterInputSchema,
	pivotEncounterTypeInputSchema,
	receiveEncounterFromQueueInputSchema,
	recordEncounterInClinicMedicationInputSchema,
	recordVitalSignInputSchema,
	removeEncounterClinicServiceInputSchema,
	removeEncounterDiagnosisInputSchema,
	removeEncounterInClinicMedicationInputSchema,
	reviewDiagnosticOrderInputSchema,
	saveClinicalNoteInputSchema,
	saveDiagnosticOrderResultsInputSchema,
	setPrimaryEncounterDiagnosisInputSchema,
	toggleEncounterInClinicMedicationBillableInputSchema,
	transitionEncounterStatusInputSchema,
} from "#/shared/schemas/encounters/encounter-inputs.schema";
import type {
	DiagnosticCatalogListResponse,
	DiagnosticOrderItemDto,
	EncounterClinicalAmendmentItemDto,
	EncounterClinicalNoteDto,
	EncounterDetailResponse,
	EncounterDiagnosisItemDto,
	EncounterDocumentsResponse,
	EncounterInClinicMedicationDto,
	EncounterLinkedServiceChargeDto,
	EncounterListItemDto,
	EncounterListResponse,
	EncounterMedicalDocumentDto,
	EncounterMutationResponse,
	EncounterPrescriptionDto,
	EncounterPrescriptionItemDto,
	EncounterSummaryResponse,
	EncounterVetSummaryDto,
	EncounterVitalSignItemDto,
	PetEncounterNavigationTargetDto,
} from "#/shared/schemas/encounters/encounter-responses.schema";
import {
	diagnosticCatalogListResponseSchema,
	diagnosticOrderItemSchema,
	encounterClinicalAmendmentItemSchema,
	encounterDetailResponseSchema,
	encounterDocumentsResponseSchema,
	encounterInClinicMedicationSchema,
	encounterLinkedServiceChargeSchema,
	encounterListItemSchema,
	encounterListResponseSchema,
	encounterMutationResponseSchema,
	encounterPrescriptionItemSchema,
	encounterPrescriptionSchema,
	encounterSummarySchema,
	petEncounterNavigationTargetSchema,
} from "#/shared/schemas/encounters/encounter-responses.schema";
import type {
	PetAllergyRecordsResponse,
	PetDemographicsDto,
} from "#/shared/schemas/pets/pet-responses.schema";
import type {
	QueueBoardResponse,
	QueueEntryDto,
} from "#/shared/schemas/queues/queue-responses.schema";
import type { EncounterDetailSeedExtension } from "./encounters.mock-seed";
import {
	createInitialEncountersSeed,
	SEED_DIAGNOSTIC_CATALOG_DEFINITIONS,
	SEED_ENCOUNTER_VETS,
	SEED_SYNTHETIC_PET_DEMOGRAPHICS_BY_PET_ID,
} from "./encounters.mock-seed";

interface EncountersMockState {
	referenceTodayIso: string;
	encounters: EncounterListItemDto[];
	medicalDocuments: EncounterMedicalDocumentDto[];
	detailExtensionsByEncounterId: Map<number, EncounterDetailSeedExtension>;
	vitalSignsByEncounterId: Map<number, EncounterVitalSignItemDto[]>;
	clinicalNotesByEncounterId: Map<number, EncounterClinicalNoteDto>;
	diagnosesByEncounterId: Map<number, EncounterDiagnosisItemDto[]>;
	amendmentsByEncounterId: Map<number, EncounterClinicalAmendmentItemDto[]>;
	vaccineServiceChargesByEncounterId: Map<
		number,
		EncounterLinkedServiceChargeDto[]
	>;
	clinicServiceChargesByEncounterId: Map<
		number,
		EncounterLinkedServiceChargeDto[]
	>;
	inClinicMedicationsByEncounterId: Map<
		number,
		EncounterInClinicMedicationDto[]
	>;
	prescriptionsByEncounterId: Map<number, EncounterPrescriptionDto[]>;
	diagnosticOrdersByEncounterId: Map<number, DiagnosticOrderItemDto[]>;
	nextEncounterId: number;
	nextDocumentId: number;
	nextVitalSignId: number;
	nextClinicalNoteId: number;
	nextDiagnosisId: number;
	nextAmendmentId: number;
	nextServiceChargeId: number;
	nextInClinicMedicationId: number;
	nextPrescriptionId: number;
	nextPrescriptionItemId: number;
	nextPrescriptionSequenceNumber: number;
	nextDiagnosticOrderId: number;
	nextDiagnosticResultId: number;
	nextDiagnosticAttachmentId: number;
	nextDiagnosticSequenceNumber: number;
	isSyncingWithQueue: boolean;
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
	const getPart = (type: Intl.DateTimeFormatPartTypes, fallback: string) =>
		parts.find((part) => part.type === type)?.value ?? fallback;
	const date = `${getPart("year", "2026")}-${getPart("month", "12")}-${getPart("day", "01")}`;
	const rawHour = getPart("hour", "09");
	const hour = rawHour === "24" ? "00" : rawHour;
	const minute = getPart("minute", "00");
	const second = getPart("second", "00");
	return `${date}T${hour}:${minute}:${second}+07:00`;
}

function createInitialMockState(): EncountersMockState {
	const seed = createInitialEncountersSeed();
	const maxEncounterId = seed.encounters.reduce(
		(max, row) => Math.max(max, row.encounterId),
		0,
	);
	const maxDocumentId = seed.medicalDocuments.reduce(
		(max, doc) => Math.max(max, doc.documentId),
		0,
	);
	let maxVitalSignId = 0;
	for (const list of Object.values(seed.vitalSignsByEncounterId)) {
		for (const item of list) {
			maxVitalSignId = Math.max(maxVitalSignId, item.vitalSignId);
		}
	}
	let maxClinicalNoteId = 0;
	for (const note of Object.values(seed.clinicalNotesByEncounterId)) {
		maxClinicalNoteId = Math.max(maxClinicalNoteId, note.clinicalNoteId);
	}
	let maxDiagnosisId = 0;
	for (const list of Object.values(seed.diagnosesByEncounterId)) {
		for (const item of list) {
			maxDiagnosisId = Math.max(maxDiagnosisId, item.diagnosisId);
		}
	}

	let maxServiceChargeId = 200;
	for (const list of Object.values(seed.clinicServiceChargesByEncounterId)) {
		for (const item of list) {
			maxServiceChargeId = Math.max(maxServiceChargeId, item.serviceChargeId);
		}
	}
	let maxInClinicMedicationId = 300;
	for (const list of Object.values(seed.inClinicMedicationsByEncounterId)) {
		for (const item of list) {
			maxInClinicMedicationId = Math.max(
				maxInClinicMedicationId,
				item.inClinicMedicationId,
			);
		}
	}
	let maxPrescriptionId = 500;
	let maxPrescriptionItemId = 5000;
	for (const list of Object.values(seed.prescriptionsByEncounterId)) {
		for (const rx of list) {
			maxPrescriptionId = Math.max(maxPrescriptionId, rx.prescriptionId);
			for (const item of rx.items) {
				maxPrescriptionItemId = Math.max(
					maxPrescriptionItemId,
					item.prescriptionItemId,
				);
			}
		}
	}
	let maxDiagnosticOrderId = 700;
	let maxDiagnosticAttachmentId = 800;
	let maxDiagnosticResultId = 900;
	for (const list of Object.values(seed.diagnosticOrdersByEncounterId)) {
		for (const order of list) {
			maxDiagnosticOrderId = Math.max(
				maxDiagnosticOrderId,
				order.diagnosticOrderId,
			);
			for (const att of order.attachments) {
				maxDiagnosticAttachmentId = Math.max(
					maxDiagnosticAttachmentId,
					att.attachmentId,
				);
			}
			for (const res of order.results) {
				maxDiagnosticResultId = Math.max(
					maxDiagnosticResultId,
					res.diagnosticResultId,
				);
			}
		}
	}

	return {
		referenceTodayIso: seed.referenceTodayIso,
		encounters: seed.encounters.map((row) => structuredClone(row)),
		medicalDocuments: seed.medicalDocuments.map((doc) => structuredClone(doc)),
		detailExtensionsByEncounterId: new Map(
			Object.entries(seed.detailExtensionsByEncounterId).map(
				([encounterId, ext]) => [Number(encounterId), structuredClone(ext)],
			),
		),
		vitalSignsByEncounterId: new Map(
			Object.entries(seed.vitalSignsByEncounterId).map(
				([encounterId, list]) => [
					Number(encounterId),
					list.map((item) => structuredClone(item)),
				],
			),
		),
		clinicalNotesByEncounterId: new Map(
			Object.entries(seed.clinicalNotesByEncounterId).map(
				([encounterId, note]) => [Number(encounterId), structuredClone(note)],
			),
		),
		diagnosesByEncounterId: new Map(
			Object.entries(seed.diagnosesByEncounterId).map(([encounterId, list]) => [
				Number(encounterId),
				list.map((item) => structuredClone(item)),
			]),
		),
		amendmentsByEncounterId: new Map(),
		vaccineServiceChargesByEncounterId: new Map(),
		clinicServiceChargesByEncounterId: new Map(
			Object.entries(seed.clinicServiceChargesByEncounterId).map(
				([encounterId, list]) => [
					Number(encounterId),
					list.map((item) => structuredClone(item)),
				],
			),
		),
		inClinicMedicationsByEncounterId: new Map(
			Object.entries(seed.inClinicMedicationsByEncounterId).map(
				([encounterId, list]) => [
					Number(encounterId),
					list.map((item) => structuredClone(item)),
				],
			),
		),
		prescriptionsByEncounterId: new Map(
			Object.entries(seed.prescriptionsByEncounterId).map(
				([encounterId, list]) => [
					Number(encounterId),
					list.map((item) => structuredClone(item)),
				],
			),
		),
		diagnosticOrdersByEncounterId: new Map(
			Object.entries(seed.diagnosticOrdersByEncounterId).map(
				([encounterId, list]) => [
					Number(encounterId),
					list.map((item) => structuredClone(item)),
				],
			),
		),
		nextEncounterId: maxEncounterId + 1,
		nextDocumentId: maxDocumentId + 1,
		nextVitalSignId: maxVitalSignId + 1,
		nextClinicalNoteId: maxClinicalNoteId + 1,
		nextDiagnosisId: maxDiagnosisId + 1,
		nextAmendmentId: 1,
		nextServiceChargeId: maxServiceChargeId + 1,
		nextInClinicMedicationId: maxInClinicMedicationId + 1,
		nextPrescriptionId: maxPrescriptionId + 1,
		nextPrescriptionItemId: maxPrescriptionItemId + 1,
		nextPrescriptionSequenceNumber: 20,
		nextDiagnosticOrderId: maxDiagnosticOrderId + 1,
		nextDiagnosticResultId: maxDiagnosticResultId + 1,
		nextDiagnosticAttachmentId: maxDiagnosticAttachmentId + 1,
		nextDiagnosticSequenceNumber: 10,
		isSyncingWithQueue: false,
	};
}

const mockState: EncountersMockState = createInitialMockState();

function buildEncounterNumber(params: {
	todayIso: string;
	isEmergency: boolean;
	sequenceNumber: number;
}): string {
	const yearMonth = params.todayIso.slice(0, 7).replace("-", "");
	const code = params.isEmergency ? "EM" : "OP";
	const seq = String(params.sequenceNumber).padStart(4, "0");
	return `ENC-${yearMonth}-${code}${seq}`.slice(0, ENCOUNTER_NUMBER_MAX_LENGTH);
}

function resolveAvailableVets(
	board?: QueueBoardResponse,
): EncounterVetSummaryDto[] {
	const vetMap = new Map<number, EncounterVetSummaryDto>();
	for (const vet of SEED_ENCOUNTER_VETS) {
		vetMap.set(vet.veterinarianId, structuredClone(vet));
	}
	if (board) {
		for (const vet of board.vets) {
			vetMap.set(vet.employeeId, {
				veterinarianId: vet.employeeId,
				fullName: vet.fullName,
				shortName: vet.shortName,
			});
		}
	}
	return [...vetMap.values()];
}

function resolveVetName(
	veterinarianId: number,
	board?: QueueBoardResponse,
): string {
	const vets = resolveAvailableVets(board);
	return (
		vets.find((vet) => vet.veterinarianId === veterinarianId)?.fullName ??
		SEED_ENCOUNTER_VETS[0]?.fullName ??
		"น.สพ. สมศักดิ์ ใจดี"
	);
}

function buildEncounterFromQueueEntry(params: {
	encounterId: number;
	encounterNumber: string;
	entry: QueueEntryDto;
	veterinarianId: number;
	veterinarianName: string;
	encounterType: EncounterTypeDto;
	chiefComplaint: string | null;
	startedAt: string;
}): EncounterListItemDto {
	const { entry } = params;
	return encounterListItemSchema.parse({
		encounterId: params.encounterId,
		encounterNumber: params.encounterNumber,
		queueEntryId: entry.queueEntryId,
		queueDate: entry.queueDate,
		queueNumber: entry.queueNumber,
		queueSequenceNumber: entry.sequenceNumber,
		appointmentId: entry.appointmentSummary?.appointmentId ?? null,
		petId: entry.petId,
		petCode: entry.petCode,
		petName: entry.petName,
		speciesName: entry.speciesName,
		speciesGroup: entry.speciesGroup,
		breedName: entry.breedName,
		petStatus: entry.petStatus,
		ownerId: entry.ownerId,
		ownerCode: entry.ownerCode,
		ownerName: entry.ownerName,
		ownerPhone: entry.ownerPhone,
		ownerIsJuristic: entry.ownerIsJuristic,
		registrationCompleteness: entry.registrationCompleteness,
		veterinarianId: params.veterinarianId,
		veterinarianName: params.veterinarianName,
		encounterType: params.encounterType,
		isEmergency: entry.priorityLevel === "EMERGENCY",
		chiefComplaint: params.chiefComplaint,
		allergyAssessmentStatus: entry.clinicalSafety.allergyAssessmentStatus,
		conditionAssessmentStatus: entry.clinicalSafety.conditionAssessmentStatus,
		encounterStatus:
			entry.queueStatus === "COMPLETED"
				? "CLOSED"
				: entry.queueStatus === "CANCELLED"
					? "CANCELLED"
					: "IN_PROGRESS",
		startedAt: params.startedAt,
		closedAt:
			entry.queueStatus === "COMPLETED"
				? (entry.completedAt ?? params.startedAt)
				: entry.queueStatus === "CANCELLED"
					? entry.updatedAt
					: null,
		closedByName:
			entry.queueStatus === "COMPLETED" || entry.queueStatus === "CANCELLED"
				? params.veterinarianName
				: null,
		cancellationReason:
			entry.queueStatus === "CANCELLED"
				? (entry.cancellationReason ?? "ยกเลิกจากคิวตรวจ")
				: null,
		updatedAt: params.startedAt,
	});
}

function syncEncountersFromQueueBoardInStore(board: QueueBoardResponse): void {
	if (mockState.isSyncingWithQueue) {
		return;
	}

	const entriesById = new Map<number, QueueEntryDto>(
		board.queueEntries.map((entry) => [entry.queueEntryId, entry]),
	);

	mockState.encounters = mockState.encounters.map((existing) => {
		if (existing.queueEntryId === null) {
			return existing;
		}
		const queueEntry = entriesById.get(existing.queueEntryId);
		if (!queueEntry) {
			return existing;
		}

		const nextVetId = queueEntry.veterinarianId ?? existing.veterinarianId;
		const nextVetName = resolveVetName(nextVetId, board);
		let nextStatus = existing.encounterStatus;
		let nextClosedAt = existing.closedAt;
		let nextClosedByName = existing.closedByName;
		let nextCancellationReason = existing.cancellationReason;
		let nextUpdatedAt = existing.updatedAt;

		if (
			queueEntry.queueStatus === "CANCELLED" &&
			existing.encounterStatus !== "CLOSED" &&
			existing.encounterStatus !== "CANCELLED"
		) {
			nextStatus = "CANCELLED";
			nextClosedAt = queueEntry.updatedAt;
			nextClosedByName = nextVetName;
			nextCancellationReason =
				queueEntry.cancellationReason ?? "ยกเลิกจากคิวตรวจ";
			nextUpdatedAt = queueEntry.updatedAt;
		} else if (
			queueEntry.queueStatus === "COMPLETED" &&
			existing.encounterStatus !== "CLOSED" &&
			existing.encounterStatus !== "CANCELLED"
		) {
			nextStatus = "CLOSED";
			nextClosedAt = queueEntry.completedAt ?? queueEntry.updatedAt;
			nextClosedByName = nextVetName;
			nextUpdatedAt = queueEntry.updatedAt;
		}

		return {
			...existing,
			petName: queueEntry.petName,
			speciesName: queueEntry.speciesName,
			speciesGroup: queueEntry.speciesGroup,
			breedName: queueEntry.breedName,
			petStatus: queueEntry.petStatus,
			ownerName: queueEntry.ownerName,
			ownerPhone: queueEntry.ownerPhone,
			ownerIsJuristic: queueEntry.ownerIsJuristic,
			registrationCompleteness: queueEntry.registrationCompleteness,
			veterinarianId: nextVetId,
			veterinarianName: nextVetName,
			isEmergency:
				existing.isEmergency || queueEntry.priorityLevel === "EMERGENCY",
			allergyAssessmentStatus:
				queueEntry.clinicalSafety.allergyAssessmentStatus,
			conditionAssessmentStatus:
				queueEntry.clinicalSafety.conditionAssessmentStatus,
			encounterStatus: nextStatus,
			closedAt: nextClosedAt,
			closedByName: nextClosedByName,
			cancellationReason: nextCancellationReason,
			updatedAt: nextUpdatedAt,
		};
	});

	for (const entry of board.queueEntries) {
		if (entry.queueStatus !== "IN_SERVICE") {
			continue;
		}
		const hasLinkedEncounter = mockState.encounters.some(
			(item) =>
				item.queueEntryId === entry.queueEntryId &&
				item.encounterStatus !== "CANCELLED",
		);
		if (hasLinkedEncounter) {
			continue;
		}

		const vetId =
			entry.veterinarianId ?? SEED_ENCOUNTER_VETS[0]?.veterinarianId ?? 1;
		const vetName = resolveVetName(vetId, board);
		const encounterId = mockState.nextEncounterId;
		mockState.nextEncounterId += 1;
		const encounterNumber = buildEncounterNumber({
			todayIso: mockState.referenceTodayIso,
			isEmergency: entry.priorityLevel === "EMERGENCY",
			sequenceNumber: encounterId,
		});
		const startedAt = entry.serviceStartedAt ?? entry.updatedAt;
		const encounter = buildEncounterFromQueueEntry({
			encounterId,
			encounterNumber,
			entry,
			veterinarianId: vetId,
			veterinarianName: vetName,
			encounterType: resolveDefaultEncounterTypeFromQueue({
				priorityLevel: entry.priorityLevel,
				appointmentType: entry.appointmentSummary?.appointmentType ?? null,
			}),
			chiefComplaint: entry.visitReason,
			startedAt,
		});

		mockState.encounters.unshift(encounter);
		attachLinkedEncounterToQueueEntryInStore({
			queueEntryId: entry.queueEntryId,
			linkedEncounter: {
				encounterNumber: encounter.encounterNumber,
				encounterStatus: encounter.encounterStatus,
				startedAt: encounter.startedAt,
				closedAt: encounter.closedAt,
			},
		});
	}
}

registerQueueBoardSyncListener((board) => {
	syncEncountersFromQueueBoardInStore(board);
});

function compareEncountersEmergencyFirst(
	a: EncounterListItemDto,
	b: EncounterListItemDto,
): number {
	if (a.isEmergency !== b.isEmergency) {
		return a.isEmergency ? -1 : 1;
	}

	if (a.isEmergency && b.isEmergency) {
		const aStarted = Date.parse(a.startedAt);
		const bStarted = Date.parse(b.startedAt);
		if (aStarted !== bStarted) {
			return bStarted - aStarted;
		}
		return b.encounterId - a.encounterId;
	}

	const aDate = a.queueDate ?? a.startedAt.slice(0, 10);
	const bDate = b.queueDate ?? b.startedAt.slice(0, 10);
	if (aDate !== bDate) {
		return bDate.localeCompare(aDate);
	}

	const aSeq = a.queueSequenceNumber ?? Number.MAX_SAFE_INTEGER;
	const bSeq = b.queueSequenceNumber ?? Number.MAX_SAFE_INTEGER;
	if (aSeq !== bSeq) {
		return aSeq - bSeq;
	}

	const startedDiff = Date.parse(b.startedAt) - Date.parse(a.startedAt);
	if (startedDiff !== 0) {
		return startedDiff;
	}
	return b.encounterId - a.encounterId;
}

function computeEncountersSummary(): EncounterSummaryResponse {
	let inProgressCount = 0;
	let waitingResultsCount = 0;
	let readyForDischargeCount = 0;
	let closedTodayCount = 0;

	for (const row of mockState.encounters) {
		if (row.encounterStatus === "IN_PROGRESS") {
			inProgressCount += 1;
		} else if (row.encounterStatus === "WAITING_RESULTS") {
			waitingResultsCount += 1;
		} else if (row.encounterStatus === "READY_FOR_DISCHARGE") {
			readyForDischargeCount += 1;
		} else if (
			row.encounterStatus === "CLOSED" &&
			row.closedAt?.startsWith(mockState.referenceTodayIso)
		) {
			closedTodayCount += 1;
		}
	}

	return encounterSummarySchema.parse({
		inProgressCount,
		waitingResultsCount,
		readyForDischargeCount,
		closedTodayCount,
		referenceTodayIso: mockState.referenceTodayIso,
	});
}

export async function getEncountersSummaryInStore(): Promise<EncounterSummaryResponse> {
	syncEncountersFromQueueBoardInStore(getQueueBoardSnapshotSync());
	return computeEncountersSummary();
}

export async function getEncountersListInStore(
	rawInput?: EncounterListQueryInput,
): Promise<EncounterListResponse> {
	const board = getQueueBoardSnapshotSync();
	syncEncountersFromQueueBoardInStore(board);

	const parsed = encounterListQueryInputSchema.parse(rawInput ?? {});
	const normalizedSearch = parsed.search?.trim().toLowerCase() ?? "";

	const filtered = mockState.encounters.filter((row) => {
		if (
			parsed.statuses &&
			parsed.statuses.length > 0 &&
			!parsed.statuses.includes(row.encounterStatus)
		) {
			return false;
		}

		if (
			parsed.encounterTypes &&
			parsed.encounterTypes.length > 0 &&
			!parsed.encounterTypes.includes(row.encounterType)
		) {
			return false;
		}

		if (
			parsed.vetIds &&
			parsed.vetIds.length > 0 &&
			!parsed.vetIds.includes(row.veterinarianId)
		) {
			return false;
		}

		if (parsed.closedTodayOnly) {
			const isClosedToday =
				row.encounterStatus === "CLOSED" &&
				Boolean(row.closedAt?.startsWith(mockState.referenceTodayIso));
			if (!isClosedToday) {
				return false;
			}
		}

		if (normalizedSearch.length > 0) {
			const haystack = [
				row.encounterNumber,
				row.queueNumber ?? "",
				row.petName,
				row.petCode,
				row.speciesName,
				row.breedName,
				row.ownerName,
				row.ownerCode,
				row.ownerPhone ?? "",
				row.veterinarianName,
			]
				.join(" ")
				.toLowerCase();

			if (!haystack.includes(normalizedSearch)) {
				return false;
			}
		}

		return true;
	});

	const sorted = [...filtered].sort(compareEncountersEmergencyFirst);
	const totalItems = sorted.length;
	const totalPages = Math.max(1, Math.ceil(totalItems / parsed.limit));
	const safePage = Math.min(parsed.page, totalPages);
	const startIndex = (safePage - 1) * parsed.limit;
	const pageItems = sorted
		.slice(startIndex, startIndex + parsed.limit)
		.map((row) => structuredClone(row));

	return encounterListResponseSchema.parse({
		page: safePage,
		limit: parsed.limit,
		totalItems,
		totalPages,
		hasNext: safePage < totalPages,
		hasPrev: safePage > 1,
		data: pageItems,
		vets: resolveAvailableVets(board),
	});
}

export async function receiveEncounterFromQueueInStore(
	rawInput: ReceiveEncounterFromQueueInput,
): Promise<EncounterMutationResponse> {
	const board = getQueueBoardSnapshotSync();
	syncEncountersFromQueueBoardInStore(board);

	const parsed = receiveEncounterFromQueueInputSchema.parse(rawInput);
	const existingActive = mockState.encounters.find(
		(row) =>
			row.queueEntryId === parsed.queueEntryId &&
			row.encounterStatus !== "CANCELLED",
	);
	if (existingActive) {
		throw new Error("คิวนี้มีเคสตรวจรักษาที่เปิดอยู่แล้ว");
	}

	const queueEntry = board.queueEntries.find(
		(entry) => entry.queueEntryId === parsed.queueEntryId,
	);
	if (!queueEntry) {
		throw new Error("ไม่พบรายการคิวรอตรวจที่ต้องการรับเข้าห้องตรวจ");
	}

	const nowIso = getBangkokNowIso();
	const encounterId = mockState.nextEncounterId;
	mockState.nextEncounterId += 1;
	const isEmergency = queueEntry.priorityLevel === "EMERGENCY";
	const encounterNumber = buildEncounterNumber({
		todayIso: mockState.referenceTodayIso,
		isEmergency,
		sequenceNumber: encounterId,
	});
	const veterinarianName = resolveVetName(parsed.veterinarianId, board);
	const resolvedType =
		parsed.encounterType ??
		resolveDefaultEncounterTypeFromQueue({
			priorityLevel: queueEntry.priorityLevel,
			appointmentType: queueEntry.appointmentSummary?.appointmentType ?? null,
		});
	const resolvedChiefComplaint =
		parsed.chiefComplaint !== undefined
			? parsed.chiefComplaint
			: queueEntry.visitReason;

	let updatedQueueEntry: QueueEntryDto;
	mockState.isSyncingWithQueue = true;
	try {
		updatedQueueEntry = receiveQueueEntryIntoEncounterInStore({
			queueEntryId: parsed.queueEntryId,
			veterinarianId: parsed.veterinarianId,
			linkedEncounter: {
				encounterNumber,
				encounterStatus: "IN_PROGRESS",
				startedAt: nowIso,
				closedAt: null,
			},
		});
	} finally {
		mockState.isSyncingWithQueue = false;
	}

	const createdEncounter = buildEncounterFromQueueEntry({
		encounterId,
		encounterNumber,
		entry: updatedQueueEntry,
		veterinarianId: parsed.veterinarianId,
		veterinarianName,
		encounterType: resolvedType,
		chiefComplaint: resolvedChiefComplaint,
		startedAt: nowIso,
	});

	mockState.encounters.unshift(createdEncounter);

	return encounterMutationResponseSchema.parse({
		encounter: structuredClone(createdEncounter),
		summary: computeEncountersSummary(),
	});
}

export async function createDirectEmergencyEncounterInStore(
	rawInput: CreateDirectEmergencyEncounterInput,
): Promise<EncounterMutationResponse> {
	const parsed = createDirectEmergencyEncounterInputSchema.parse(rawInput);
	const { patientSnapshot } = parsed;

	if (patientSnapshot.petStatus === "DECEASED") {
		throw new Error("ไม่สามารถเปิดเคสให้สัตว์เลี้ยงที่เสียชีวิตแล้วได้");
	}

	const board = getQueueBoardSnapshotSync();
	const nowIso = getBangkokNowIso();
	const encounterId = mockState.nextEncounterId;
	mockState.nextEncounterId += 1;
	const encounterNumber = buildEncounterNumber({
		todayIso: mockState.referenceTodayIso,
		isEmergency: true,
		sequenceNumber: encounterId,
	});
	const veterinarianName = resolveVetName(parsed.veterinarianId, board);

	const createdEncounter = encounterListItemSchema.parse({
		encounterId,
		encounterNumber,
		queueEntryId: null,
		queueDate: null,
		queueNumber: null,
		queueSequenceNumber: null,
		appointmentId: null,
		petId: patientSnapshot.petId,
		petCode: patientSnapshot.petCode,
		petName: patientSnapshot.petName,
		speciesName: patientSnapshot.speciesName,
		speciesGroup: patientSnapshot.speciesGroup,
		breedName: patientSnapshot.breedName,
		petStatus: patientSnapshot.petStatus,
		ownerId: patientSnapshot.ownerId,
		ownerCode: patientSnapshot.ownerCode,
		ownerName: patientSnapshot.ownerName,
		ownerPhone: patientSnapshot.ownerPhone,
		ownerIsJuristic: patientSnapshot.ownerIsJuristic,
		registrationCompleteness: patientSnapshot.registrationCompleteness,
		veterinarianId: parsed.veterinarianId,
		veterinarianName,
		encounterType: "EMERGENCY",
		isEmergency: true,
		chiefComplaint: parsed.chiefComplaint,
		allergyAssessmentStatus: patientSnapshot.allergyAssessmentStatus,
		conditionAssessmentStatus: patientSnapshot.conditionAssessmentStatus,
		encounterStatus: "IN_PROGRESS",
		startedAt: nowIso,
		closedAt: null,
		closedByName: null,
		cancellationReason: null,
		updatedAt: nowIso,
	});

	mockState.encounters.unshift(createdEncounter);

	return encounterMutationResponseSchema.parse({
		encounter: structuredClone(createdEncounter),
		summary: computeEncountersSummary(),
	});
}

export async function cancelEncounterInStore(
	rawInput: CancelEncounterInput,
): Promise<EncounterMutationResponse> {
	const parsed = cancelEncounterInputSchema.parse(rawInput);
	const existing = mockState.encounters.find(
		(row) => row.encounterId === parsed.encounterId,
	);
	if (!existing) {
		throw new Error("ไม่พบเคสตรวจรักษาที่ต้องการยกเลิก");
	}
	if (
		existing.encounterStatus === "CLOSED" ||
		existing.encounterStatus === "CANCELLED"
	) {
		throw new Error("ไม่สามารถยกเลิกเคสที่ปิดเคสหรือยกเลิกไปแล้วได้");
	}

	const nowIso = getBangkokNowIso();
	const updatedEncounter: EncounterListItemDto = encounterListItemSchema.parse({
		...existing,
		encounterStatus: "CANCELLED",
		cancellationReason: parsed.cancellationReason,
		closedAt: nowIso,
		closedByName: existing.veterinarianName,
		updatedAt: nowIso,
	});

	mockState.encounters = mockState.encounters.map((row) =>
		row.encounterId === parsed.encounterId ? updatedEncounter : row,
	);

	if (existing.queueEntryId !== null) {
		mockState.isSyncingWithQueue = true;
		try {
			syncQueueEntryFromEncounterCancellationInStore({
				queueEntryId: existing.queueEntryId,
				cancellationReason: parsed.cancellationReason,
				closedAt: nowIso,
			});
		} finally {
			mockState.isSyncingWithQueue = false;
		}
	}

	return encounterMutationResponseSchema.parse({
		encounter: structuredClone(updatedEncounter),
		summary: computeEncountersSummary(),
	});
}

export async function getEncounterDocumentsInStore(
	rawInput: GetEncounterDocumentsInput,
): Promise<EncounterDocumentsResponse> {
	const parsed = getEncounterDocumentsInputSchema.parse(rawInput);
	const encounter = mockState.encounters.find(
		(row) => row.encounterId === parsed.encounterId,
	);
	if (!encounter) {
		throw new Error("ไม่พบข้อมูลเคสตรวจรักษาสำหรับพิมพ์เอกสาร");
	}

	const documents = mockState.medicalDocuments
		.filter((doc) => doc.encounterId === parsed.encounterId)
		.map((doc) => structuredClone(doc));

	return encounterDocumentsResponseSchema.parse({
		encounter: structuredClone(encounter),
		documents,
	});
}

function getOrInitializeDetailExtension(
	encounter: EncounterListItemDto,
	board: QueueBoardResponse,
): EncounterDetailSeedExtension {
	const existing = mockState.detailExtensionsByEncounterId.get(
		encounter.encounterId,
	);
	if (existing) {
		return existing;
	}

	const queueEntry =
		encounter.queueEntryId !== null
			? board.queueEntries.find(
					(entry) => entry.queueEntryId === encounter.queueEntryId,
				)
			: undefined;
	const docCount = mockState.medicalDocuments.filter(
		(doc) => doc.encounterId === encounter.encounterId,
	).length;
	const isAssessed =
		encounter.allergyAssessmentStatus !== "UNASSESSED" &&
		encounter.conditionAssessmentStatus !== "UNASSESSED";

	const created: EncounterDetailSeedExtension = {
		initialAllergyHistory: null,
		initialMedicalHistory: null,
		safetyReviewedAt: isAssessed ? encounter.startedAt : null,
		safetyReviewedByName: isAssessed ? encounter.veterinarianName : null,
		dischargeInstructions: null,
		weightSummary: {
			latestWeightKg: queueEntry?.petDemographics?.initialWeightKg ?? null,
			previousWeightKg: null,
			deltaKg: null,
			latestMeasuredAt: queueEntry?.petDemographics?.initialWeightKg
				? encounter.startedAt
				: null,
		},
		tabCounts: {
			safetyRiskCount:
				(encounter.allergyAssessmentStatus === "HAS_ALLERGIES" ? 1 : 0) +
				(encounter.conditionAssessmentStatus === "HAS_CONDITIONS" ? 1 : 0),
			dueVaccineCount: 0,
			activeMedicationCount: 0,
			pendingDiagnosticCount: 0,
			criticalDiagnosticCount: 0,
			activeSurgeryCount: 0,
			followUpCount: 0,
			documentCount: docCount,
			amendmentCount: 0,
		},
		closeReadiness: {
			hasSafetyAssessment: isAssessed,
			hasVitals: false,
			hasSoapContent: false,
			hasDiagnosis: false,
			pendingLabCount: 0,
			pendingInHouseLabCount: 0,
			pendingOutsourcedLabCount: 0,
			activeSurgeryCount: 0,
		},
	};
	mockState.detailExtensionsByEncounterId.set(encounter.encounterId, created);
	return created;
}

function resolveFallbackPetDemographics(
	encounter: EncounterListItemDto,
	board: QueueBoardResponse,
): PetDemographicsDto {
	const queueEntry =
		encounter.queueEntryId !== null
			? board.queueEntries.find(
					(entry) => entry.queueEntryId === encounter.queueEntryId,
				)
			: undefined;
	if (queueEntry?.petDemographics) {
		return structuredClone(queueEntry.petDemographics);
	}

	const syntheticDemo =
		SEED_SYNTHETIC_PET_DEMOGRAPHICS_BY_PET_ID[encounter.petId];
	if (syntheticDemo) {
		return structuredClone(syntheticDemo);
	}

	return {
		sex: "UNKNOWN",
		reproductiveStatus: "UNKNOWN",
		ageLabel: "ไม่ระบุอายุ",
		dateOfBirth: null,
		birthDateIsEstimated: false,
		color: null,
		initialWeightKg: null,
		temperament: "DOCILE",
		microchipNumber: null,
	};
}

export async function getEncounterByIdInStore(
	rawEncounterId: number,
): Promise<EncounterDetailResponse> {
	const { encounterId } = encounterIdParamSchema.parse({
		encounterId: rawEncounterId,
	});
	const board = getQueueBoardSnapshotSync();
	syncEncountersFromQueueBoardInStore(board);

	const encounter = mockState.encounters.find(
		(row) => row.encounterId === encounterId,
	);
	if (!encounter) {
		throw new Error("ENCOUNTER_NOT_FOUND");
	}

	const ext = getOrInitializeDetailExtension(encounter, board);
	const allergyRecords = getPetAllergyRecordsSnapshotSync(encounter.petId);
	const vaccineBook = getPetVaccineBookSnapshotSync(encounter.petId);
	const docCount = mockState.medicalDocuments.filter(
		(doc) => doc.encounterId === encounter.encounterId,
	).length;

	const reconciledEncounter: EncounterListItemDto = {
		...encounter,
		petStatus:
			allergyRecords.petStatus === "DECEASED"
				? "DECEASED"
				: encounter.petStatus,
		allergyAssessmentStatus: allergyRecords.allergyAssessmentStatus,
		conditionAssessmentStatus: allergyRecords.conditionAssessmentStatus,
	};

	const activeAllergyCount = allergyRecords.allergies.filter(
		(item) =>
			item.verificationStatus === "CONFIRMED" ||
			item.verificationStatus === "SUSPECTED",
	).length;
	const activeConditionCount = allergyRecords.chronicConditions.filter(
		(item) => item.conditionStatus !== "RESOLVED",
	).length;
	const safetyRiskCount =
		activeAllergyCount +
		activeConditionCount +
		allergyRecords.medicalAlerts.filter((item) => item.isActive).length +
		vaccineBook.safetyAlerts.length;

	const vitalSigns = getOrInitializeVitalSigns(reconciledEncounter);
	const clinicalNote = getOrInitializeClinicalNote(reconciledEncounter);
	const diagnoses = getOrInitializeDiagnoses(reconciledEncounter);
	const amendments =
		mockState.amendmentsByEncounterId.get(reconciledEncounter.encounterId) ??
		[];
	const vaccineServiceCharges =
		mockState.vaccineServiceChargesByEncounterId.get(
			reconciledEncounter.encounterId,
		) ?? [];
	const clinicServiceCharges =
		mockState.clinicServiceChargesByEncounterId.get(
			reconciledEncounter.encounterId,
		) ?? [];
	const inClinicMedications =
		mockState.inClinicMedicationsByEncounterId.get(
			reconciledEncounter.encounterId,
		) ?? [];
	const prescriptions =
		mockState.prescriptionsByEncounterId.get(reconciledEncounter.encounterId) ??
		[];
	const diagnosticOrders =
		mockState.diagnosticOrdersByEncounterId.get(
			reconciledEncounter.encounterId,
		) ?? [];

	const activeDiagnosticOrders = diagnosticOrders.filter(
		(order) => order.orderStatus !== "CANCELLED",
	);
	const unreviewedDiagnosticOrders = activeDiagnosticOrders.filter(
		(order) => order.orderStatus !== "REVIEWED",
	);
	const pendingInHouseLabCount = unreviewedDiagnosticOrders.filter(
		(order) => order.executionMode === "IN_HOUSE",
	).length;
	const pendingOutsourcedLabCount = unreviewedDiagnosticOrders.filter(
		(order) => order.executionMode === "OUTSOURCED",
	).length;
	const computedPendingDiagnosticCount = unreviewedDiagnosticOrders.length;
	const computedCriticalDiagnosticCount = unreviewedDiagnosticOrders.filter(
		(order) =>
			order.results.some((result) => result.abnormalFlag === "CRITICAL"),
	).length;

	const activeInClinicMedicationCount = inClinicMedications.filter(
		(item) => item.syncStatus !== "CANCELLED",
	).length;
	const activePrescriptionItemCount = prescriptions.reduce((total, rx) => {
		if (rx.prescriptionStatus === "CANCELLED") return total;
		return (
			total + rx.items.filter((line) => line.itemStatus !== "CANCELLED").length
		);
	}, 0);
	const computedActiveMedicationCount =
		vaccineServiceCharges.length +
		clinicServiceCharges.length +
		activeInClinicMedicationCount +
		activePrescriptionItemCount;

	const hasSoapContent = Boolean(
		clinicalNote.subjective?.trim() ||
			clinicalNote.objective?.trim() ||
			clinicalNote.assessment?.trim() ||
			clinicalNote.plan?.trim(),
	);

	return encounterDetailResponseSchema.parse({
		encounter: structuredClone(reconciledEncounter),
		patientDemographics: resolveFallbackPetDemographics(
			reconciledEncounter,
			board,
		),
		weightSummary: structuredClone(ext.weightSummary),
		initialAllergyHistory: ext.initialAllergyHistory,
		initialMedicalHistory: ext.initialMedicalHistory,
		safetyReviewedAt: ext.safetyReviewedAt ?? allergyRecords.lastReviewedAt,
		safetyReviewedByName:
			ext.safetyReviewedByName ?? allergyRecords.lastReviewedByName,
		dischargeInstructions: ext.dischargeInstructions,
		tabCounts: {
			...ext.tabCounts,
			safetyRiskCount,
			dueVaccineCount: vaccineBook.urgentPlanCount,
			activeMedicationCount: computedActiveMedicationCount,
			pendingDiagnosticCount: computedPendingDiagnosticCount,
			criticalDiagnosticCount: computedCriticalDiagnosticCount,
			documentCount: docCount,
			amendmentCount: amendments.length,
		},
		closeReadiness: {
			...ext.closeReadiness,
			hasSafetyAssessment:
				allergyRecords.allergyAssessmentStatus !== "UNASSESSED" &&
				allergyRecords.conditionAssessmentStatus !== "UNASSESSED",
			hasVitals: vitalSigns.length > 0,
			hasSoapContent,
			hasDiagnosis: diagnoses.length > 0,
			pendingLabCount: computedPendingDiagnosticCount,
			pendingInHouseLabCount,
			pendingOutsourcedLabCount,
		},
		availableVets: resolveAvailableVets(board),
		vitalSigns: structuredClone(vitalSigns),
		clinicalNote: structuredClone(clinicalNote),
		diagnoses: structuredClone(diagnoses),
		amendments: structuredClone(amendments),
		vaccineServiceCharges: structuredClone(vaccineServiceCharges),
		clinicServiceCharges: structuredClone(clinicServiceCharges),
		inClinicMedications: structuredClone(inClinicMedications),
		prescriptions: structuredClone(prescriptions),
		diagnosticOrders: structuredClone(diagnosticOrders),
	});
}

function getOrInitializeVitalSigns(
	encounter: EncounterListItemDto,
): EncounterVitalSignItemDto[] {
	const existing = mockState.vitalSignsByEncounterId.get(encounter.encounterId);
	if (existing) {
		return existing;
	}
	const created: EncounterVitalSignItemDto[] = [];
	mockState.vitalSignsByEncounterId.set(encounter.encounterId, created);
	return created;
}

function getOrInitializeClinicalNote(
	encounter: EncounterListItemDto,
): EncounterClinicalNoteDto {
	const existing = mockState.clinicalNotesByEncounterId.get(
		encounter.encounterId,
	);
	if (existing) {
		return existing;
	}
	const isClosed = encounter.encounterStatus === "CLOSED";
	const created: EncounterClinicalNoteDto = {
		clinicalNoteId: mockState.nextClinicalNoteId,
		encounterId: encounter.encounterId,
		subjective: null,
		objective: null,
		assessment: null,
		plan: null,
		isSigned: isClosed,
		signedAt: isClosed ? encounter.closedAt : null,
		signedByName: isClosed
			? (encounter.closedByName ?? encounter.veterinarianName)
			: null,
		updatedAt: encounter.updatedAt,
	};
	mockState.nextClinicalNoteId += 1;
	mockState.clinicalNotesByEncounterId.set(encounter.encounterId, created);
	return created;
}

function getOrInitializeDiagnoses(
	encounter: EncounterListItemDto,
): EncounterDiagnosisItemDto[] {
	const existing = mockState.diagnosesByEncounterId.get(encounter.encounterId);
	if (existing) {
		return existing;
	}
	const created: EncounterDiagnosisItemDto[] = [];
	mockState.diagnosesByEncounterId.set(encounter.encounterId, created);
	return created;
}

export async function transitionEncounterStatusInStore(
	rawInput: TransitionEncounterStatusInput,
): Promise<EncounterMutationResponse> {
	const parsed = transitionEncounterStatusInputSchema.parse(rawInput);
	const existing = mockState.encounters.find(
		(row) => row.encounterId === parsed.encounterId,
	);
	if (!existing) {
		throw new Error("ENCOUNTER_NOT_FOUND");
	}
	if (
		existing.encounterStatus === "CLOSED" ||
		existing.encounterStatus === "CANCELLED"
	) {
		throw new Error("ไม่สามารถเปลี่ยนสถานะเคสที่ปิดเคสหรือยกเลิกไปแล้วได้");
	}

	const nowIso = getBangkokNowIso();
	const updatedEncounter: EncounterListItemDto = encounterListItemSchema.parse({
		...existing,
		encounterStatus: parsed.targetStatus,
		updatedAt: nowIso,
	});

	mockState.encounters = mockState.encounters.map((row) =>
		row.encounterId === parsed.encounterId ? updatedEncounter : row,
	);

	if (existing.queueEntryId !== null) {
		mockState.isSyncingWithQueue = true;
		try {
			syncQueueEntryFromEncounterStatusInStore({
				queueEntryId: existing.queueEntryId,
				targetStatus: parsed.targetStatus,
			});
		} finally {
			mockState.isSyncingWithQueue = false;
		}
	}

	return encounterMutationResponseSchema.parse({
		encounter: structuredClone(updatedEncounter),
		summary: computeEncountersSummary(),
	});
}

export async function pivotEncounterTypeInStore(
	rawInput: PivotEncounterTypeInput,
): Promise<EncounterMutationResponse> {
	const parsed = pivotEncounterTypeInputSchema.parse(rawInput);
	const existing = mockState.encounters.find(
		(row) => row.encounterId === parsed.encounterId,
	);
	if (!existing) {
		throw new Error("ENCOUNTER_NOT_FOUND");
	}
	if (
		existing.encounterStatus === "CLOSED" ||
		existing.encounterStatus === "CANCELLED"
	) {
		throw new Error("ไม่สามารถเปลี่ยนประเภทเคสที่ปิดเคสหรือยกเลิกไปแล้วได้");
	}

	const nowIso = getBangkokNowIso();
	const updatedEncounter: EncounterListItemDto = encounterListItemSchema.parse({
		...existing,
		encounterType: parsed.encounterType,
		isEmergency: existing.isEmergency || parsed.encounterType === "EMERGENCY",
		updatedAt: nowIso,
	});

	mockState.encounters = mockState.encounters.map((row) =>
		row.encounterId === parsed.encounterId ? updatedEncounter : row,
	);

	return encounterMutationResponseSchema.parse({
		encounter: structuredClone(updatedEncounter),
		summary: computeEncountersSummary(),
	});
}

export async function confirmEncounterSafetyInStore(
	rawInput: ConfirmEncounterSafetyInput,
): Promise<EncounterMutationResponse> {
	const parsed = confirmEncounterSafetyInputSchema.parse(rawInput);
	const existing = mockState.encounters.find(
		(row) => row.encounterId === parsed.encounterId,
	);
	if (!existing) {
		throw new Error("ENCOUNTER_NOT_FOUND");
	}

	const board = getQueueBoardSnapshotSync();
	const reviewedByName = resolveVetName(parsed.reviewedByStaffId, board);
	const nowIso = getBangkokNowIso();

	const updatedSafety = confirmSafetyAssessmentInAllergyStore({
		petId: existing.petId,
		confirmNoKnownAllergies: parsed.confirmNoKnownAllergies,
		confirmNoKnownConditions: parsed.confirmNoKnownConditions,
		reviewedByName,
	});

	const existingExt = getOrInitializeDetailExtension(existing, board);
	mockState.detailExtensionsByEncounterId.set(existing.encounterId, {
		...existingExt,
		safetyReviewedAt: nowIso,
		safetyReviewedByName: reviewedByName,
		closeReadiness: {
			...existingExt.closeReadiness,
			hasSafetyAssessment:
				updatedSafety.allergyAssessmentStatus !== "UNASSESSED" &&
				updatedSafety.conditionAssessmentStatus !== "UNASSESSED",
		},
	});

	const updatedEncounter: EncounterListItemDto = encounterListItemSchema.parse({
		...existing,
		allergyAssessmentStatus: updatedSafety.allergyAssessmentStatus,
		conditionAssessmentStatus: updatedSafety.conditionAssessmentStatus,
		updatedAt: nowIso,
	});

	mockState.encounters = mockState.encounters.map((row) =>
		row.encounterId === parsed.encounterId ? updatedEncounter : row,
	);

	if (existing.queueEntryId !== null) {
		mockState.isSyncingWithQueue = true;
		try {
			syncQueueEntrySafetyFromEncounterInStore({
				queueEntryId: existing.queueEntryId,
				allergyAssessmentStatus: updatedSafety.allergyAssessmentStatus,
				conditionAssessmentStatus: updatedSafety.conditionAssessmentStatus,
			});
		} finally {
			mockState.isSyncingWithQueue = false;
		}
	}

	return encounterMutationResponseSchema.parse({
		encounter: structuredClone(updatedEncounter),
		summary: computeEncountersSummary(),
	});
}

export async function closeEncounterInStore(
	rawInput: CloseEncounterInput,
): Promise<EncounterMutationResponse> {
	const parsed = closeEncounterInputSchema.parse(rawInput);
	const existing = mockState.encounters.find(
		(row) => row.encounterId === parsed.encounterId,
	);
	if (!existing) {
		throw new Error("ENCOUNTER_NOT_FOUND");
	}
	if (
		existing.encounterStatus === "CLOSED" ||
		existing.encounterStatus === "CANCELLED"
	) {
		throw new Error("เคสนี้ถูกปิดหรือยกเลิกไปแล้ว");
	}

	const board = getQueueBoardSnapshotSync();
	const nowIso = getBangkokNowIso();
	const existingExt = getOrInitializeDetailExtension(existing, board);
	mockState.detailExtensionsByEncounterId.set(existing.encounterId, {
		...existingExt,
		dischargeInstructions:
			parsed.dischargeInstructions !== undefined
				? parsed.dischargeInstructions
				: existingExt.dischargeInstructions,
	});

	const existingNote = getOrInitializeClinicalNote(existing);
	mockState.clinicalNotesByEncounterId.set(existing.encounterId, {
		...existingNote,
		isSigned: true,
		signedAt: nowIso,
		signedByName: existing.veterinarianName,
		updatedAt: nowIso,
	});

	const updatedEncounter: EncounterListItemDto = encounterListItemSchema.parse({
		...existing,
		encounterStatus: "CLOSED",
		closedAt: nowIso,
		closedByName: existing.veterinarianName,
		updatedAt: nowIso,
	});

	mockState.encounters = mockState.encounters.map((row) =>
		row.encounterId === parsed.encounterId ? updatedEncounter : row,
	);

	if (existing.queueEntryId !== null) {
		mockState.isSyncingWithQueue = true;
		try {
			syncQueueEntryFromEncounterStatusInStore({
				queueEntryId: existing.queueEntryId,
				targetStatus: "CLOSED",
				closedAt: nowIso,
			});
		} finally {
			mockState.isSyncingWithQueue = false;
		}
	}

	return encounterMutationResponseSchema.parse({
		encounter: structuredClone(updatedEncounter),
		summary: computeEncountersSummary(),
	});
}

export async function markPetDeceasedFromEncounterInStore(
	rawInput: MarkPetDeceasedFromEncounterInput,
): Promise<EncounterMutationResponse> {
	const parsed = markPetDeceasedFromEncounterInputSchema.parse(rawInput);
	const existing = mockState.encounters.find(
		(row) => row.encounterId === parsed.encounterId,
	);
	if (!existing) {
		throw new Error("ENCOUNTER_NOT_FOUND");
	}

	const nowIso = getBangkokNowIso();
	const updatedEncounter: EncounterListItemDto = encounterListItemSchema.parse({
		...existing,
		petStatus: "DECEASED",
		updatedAt: nowIso,
	});

	mockState.encounters = mockState.encounters.map((row) =>
		row.petId === existing.petId
			? encounterListItemSchema.parse({
					...row,
					petStatus: "DECEASED",
					updatedAt:
						row.encounterId === existing.encounterId ? nowIso : row.updatedAt,
				})
			: row,
	);

	syncPetStatusInAllergyStore(existing.petId, "DECEASED");
	syncPetStatusInVaccineStore(existing.petId, "DECEASED");

	mockState.isSyncingWithQueue = true;
	try {
		syncAppointmentPetDeceasedInStore({
			petId: existing.petId,
			reason: parsed.reason,
		});
		syncQueueEntryPetDeceasedInStore({
			petId: existing.petId,
			closedAt: nowIso,
		});
	} finally {
		mockState.isSyncingWithQueue = false;
	}

	return encounterMutationResponseSchema.parse({
		encounter: structuredClone(updatedEncounter),
		summary: computeEncountersSummary(),
	});
}

export async function recordVitalSignInStore(
	rawInput: RecordVitalSignInput,
): Promise<EncounterMutationResponse> {
	const parsed = recordVitalSignInputSchema.parse(rawInput);
	const existing = mockState.encounters.find(
		(row) => row.encounterId === parsed.encounterId,
	);
	if (!existing) {
		throw new Error("ENCOUNTER_NOT_FOUND");
	}
	if (
		existing.encounterStatus === "CLOSED" ||
		existing.encounterStatus === "CANCELLED"
	) {
		throw new Error("ไม่สามารถบันทึกสัญญาณชีพในเคสที่ปิดหรือยกเลิกแล้วได้");
	}

	const board = getQueueBoardSnapshotSync();
	const nowIso = getBangkokNowIso();
	const recordedByName = resolveVetName(parsed.recordedByStaffId, board);
	const currentVitals = getOrInitializeVitalSigns(existing);

	const newRecord: EncounterVitalSignItemDto = {
		vitalSignId: mockState.nextVitalSignId,
		encounterId: existing.encounterId,
		petId: existing.petId,
		temperatureC: parsed.temperatureC,
		heartRateBpm: parsed.heartRateBpm,
		respiratoryRateBpm: parsed.respiratoryRateBpm,
		mucousMembrane: parsed.mucousMembrane,
		crtSeconds: parsed.crtSeconds,
		dehydrationPercent: parsed.dehydrationPercent,
		bcsScore: parsed.bcsScore,
		painScore: parsed.painScore,
		notes: parsed.notes,
		measuredAt: nowIso,
		recordedByName,
	};
	mockState.nextVitalSignId += 1;
	mockState.vitalSignsByEncounterId.set(existing.encounterId, [
		newRecord,
		...currentVitals,
	]);

	const ext = getOrInitializeDetailExtension(existing, board);
	mockState.detailExtensionsByEncounterId.set(existing.encounterId, {
		...ext,
		closeReadiness: {
			...ext.closeReadiness,
			hasVitals: true,
		},
	});

	const updatedEncounter: EncounterListItemDto = encounterListItemSchema.parse({
		...existing,
		updatedAt: nowIso,
	});
	mockState.encounters = mockState.encounters.map((row) =>
		row.encounterId === parsed.encounterId ? updatedEncounter : row,
	);

	return encounterMutationResponseSchema.parse({
		encounter: structuredClone(updatedEncounter),
		summary: computeEncountersSummary(),
	});
}

export async function saveClinicalNoteInStore(
	rawInput: SaveClinicalNoteInput,
): Promise<EncounterMutationResponse> {
	const parsed = saveClinicalNoteInputSchema.parse(rawInput);
	const existing = mockState.encounters.find(
		(row) => row.encounterId === parsed.encounterId,
	);
	if (!existing) {
		throw new Error("ENCOUNTER_NOT_FOUND");
	}
	const existingNote = getOrInitializeClinicalNote(existing);
	if (
		existing.encounterStatus === "CLOSED" ||
		existing.encounterStatus === "CANCELLED" ||
		existingNote.isSigned
	) {
		throw new Error("เวชระเบียนถูกลงนามรับรองแล้ว กรุณาใช้บันทึกแก้ไขเพิ่มเติมในแท็บเอกสาร");
	}

	const board = getQueueBoardSnapshotSync();
	const nowIso = getBangkokNowIso();

	const updatedNote: EncounterClinicalNoteDto = {
		...existingNote,
		subjective: parsed.subjective,
		objective: parsed.objective,
		assessment: parsed.assessment,
		plan: parsed.plan,
		updatedAt: nowIso,
	};
	mockState.clinicalNotesByEncounterId.set(existing.encounterId, updatedNote);

	const ext = getOrInitializeDetailExtension(existing, board);
	const hasSoapContent = Boolean(
		updatedNote.subjective?.trim() ||
			updatedNote.objective?.trim() ||
			updatedNote.assessment?.trim() ||
			updatedNote.plan?.trim(),
	);
	mockState.detailExtensionsByEncounterId.set(existing.encounterId, {
		...ext,
		dischargeInstructions: parsed.dischargeInstructions,
		closeReadiness: {
			...ext.closeReadiness,
			hasSoapContent,
		},
	});

	const updatedEncounter: EncounterListItemDto = encounterListItemSchema.parse({
		...existing,
		chiefComplaint: parsed.chiefComplaint,
		updatedAt: nowIso,
	});
	mockState.encounters = mockState.encounters.map((row) =>
		row.encounterId === parsed.encounterId ? updatedEncounter : row,
	);

	return encounterMutationResponseSchema.parse({
		encounter: structuredClone(updatedEncounter),
		summary: computeEncountersSummary(),
	});
}

export async function addEncounterDiagnosisInStore(
	rawInput: AddEncounterDiagnosisInput,
): Promise<EncounterMutationResponse> {
	const parsed = addEncounterDiagnosisInputSchema.parse(rawInput);
	const existing = mockState.encounters.find(
		(row) => row.encounterId === parsed.encounterId,
	);
	if (!existing) {
		throw new Error("ENCOUNTER_NOT_FOUND");
	}
	if (
		existing.encounterStatus === "CLOSED" ||
		existing.encounterStatus === "CANCELLED"
	) {
		throw new Error("ไม่สามารถเพิ่มคำวินิจฉัยในเคสที่ปิดหรือยกเลิกแล้วได้");
	}

	const board = getQueueBoardSnapshotSync();
	const nowIso = getBangkokNowIso();
	const diagnosedByName = resolveVetName(parsed.diagnosedByStaffId, board);
	const currentDiagnoses = getOrInitializeDiagnoses(existing);

	const nextBase = parsed.isPrimary
		? currentDiagnoses.map((item) => ({ ...item, isPrimary: false }))
		: currentDiagnoses;

	const newDiagnosis: EncounterDiagnosisItemDto = {
		diagnosisId: mockState.nextDiagnosisId,
		encounterId: existing.encounterId,
		diagnosisName: parsed.diagnosisName,
		diagnosisType: parsed.diagnosisType,
		isPrimary: parsed.isPrimary || nextBase.length === 0,
		notes: parsed.notes,
		diagnosedByName,
		createdAt: nowIso,
	};
	mockState.nextDiagnosisId += 1;
	mockState.diagnosesByEncounterId.set(existing.encounterId, [
		newDiagnosis,
		...nextBase,
	]);

	const ext = getOrInitializeDetailExtension(existing, board);
	mockState.detailExtensionsByEncounterId.set(existing.encounterId, {
		...ext,
		closeReadiness: {
			...ext.closeReadiness,
			hasDiagnosis: true,
		},
	});

	const updatedEncounter: EncounterListItemDto = encounterListItemSchema.parse({
		...existing,
		updatedAt: nowIso,
	});
	mockState.encounters = mockState.encounters.map((row) =>
		row.encounterId === parsed.encounterId ? updatedEncounter : row,
	);

	return encounterMutationResponseSchema.parse({
		encounter: structuredClone(updatedEncounter),
		summary: computeEncountersSummary(),
	});
}

export async function setPrimaryEncounterDiagnosisInStore(
	rawInput: SetPrimaryEncounterDiagnosisInput,
): Promise<EncounterMutationResponse> {
	const parsed = setPrimaryEncounterDiagnosisInputSchema.parse(rawInput);
	const existing = mockState.encounters.find(
		(row) => row.encounterId === parsed.encounterId,
	);
	if (!existing) {
		throw new Error("ENCOUNTER_NOT_FOUND");
	}
	if (
		existing.encounterStatus === "CLOSED" ||
		existing.encounterStatus === "CANCELLED"
	) {
		throw new Error("ไม่สามารถแก้ไขคำวินิจฉัยหลักหลังปิดเคสแล้วได้");
	}

	const currentDiagnoses = getOrInitializeDiagnoses(existing);
	const targetExists = currentDiagnoses.some(
		(item) => item.diagnosisId === parsed.diagnosisId,
	);
	if (!targetExists) {
		throw new Error("ไม่พบรายการคำวินิจฉัยที่ต้องการตั้งเป็นโรคหลัก");
	}

	const nowIso = getBangkokNowIso();
	mockState.diagnosesByEncounterId.set(
		existing.encounterId,
		currentDiagnoses.map((item) => ({
			...item,
			isPrimary: item.diagnosisId === parsed.diagnosisId,
		})),
	);

	const updatedEncounter: EncounterListItemDto = encounterListItemSchema.parse({
		...existing,
		updatedAt: nowIso,
	});
	mockState.encounters = mockState.encounters.map((row) =>
		row.encounterId === parsed.encounterId ? updatedEncounter : row,
	);

	return encounterMutationResponseSchema.parse({
		encounter: structuredClone(updatedEncounter),
		summary: computeEncountersSummary(),
	});
}

export async function removeEncounterDiagnosisInStore(
	rawInput: RemoveEncounterDiagnosisInput,
): Promise<EncounterMutationResponse> {
	const parsed = removeEncounterDiagnosisInputSchema.parse(rawInput);
	const existing = mockState.encounters.find(
		(row) => row.encounterId === parsed.encounterId,
	);
	if (!existing) {
		throw new Error("ENCOUNTER_NOT_FOUND");
	}
	if (
		existing.encounterStatus === "CLOSED" ||
		existing.encounterStatus === "CANCELLED"
	) {
		throw new Error("ไม่สามารถลบคำวินิจฉัยหลังปิดเคสแล้วได้");
	}

	const currentDiagnoses = getOrInitializeDiagnoses(existing);
	const filtered = currentDiagnoses.filter(
		(item) => item.diagnosisId !== parsed.diagnosisId,
	);
	const nextList =
		filtered.length > 0 && !filtered.some((item) => item.isPrimary)
			? filtered.map((item, idx) =>
					idx === 0 ? { ...item, isPrimary: true } : item,
				)
			: filtered;

	mockState.diagnosesByEncounterId.set(existing.encounterId, nextList);

	const board = getQueueBoardSnapshotSync();
	const nowIso = getBangkokNowIso();
	const ext = getOrInitializeDetailExtension(existing, board);
	mockState.detailExtensionsByEncounterId.set(existing.encounterId, {
		...ext,
		closeReadiness: {
			...ext.closeReadiness,
			hasDiagnosis: nextList.length > 0,
		},
	});

	const updatedEncounter: EncounterListItemDto = encounterListItemSchema.parse({
		...existing,
		updatedAt: nowIso,
	});
	mockState.encounters = mockState.encounters.map((row) =>
		row.encounterId === parsed.encounterId ? updatedEncounter : row,
	);

	return encounterMutationResponseSchema.parse({
		encounter: structuredClone(updatedEncounter),
		summary: computeEncountersSummary(),
	});
}

export async function syncEncounterPetWeightSummaryInStore(params: {
	encounterId: number;
	petId: number;
	newWeightKg: number;
	measuredAt: string;
}): Promise<void> {
	const board = getQueueBoardSnapshotSync();
	for (const enc of mockState.encounters) {
		if (enc.petId !== params.petId && enc.encounterId !== params.encounterId) {
			continue;
		}
		const ext = getOrInitializeDetailExtension(enc, board);
		const prevLatest = ext.weightSummary.latestWeightKg;
		const previousWeightKg =
			prevLatest !== null && Math.abs(prevLatest - params.newWeightKg) > 0.0005
				? prevLatest
				: ext.weightSummary.previousWeightKg;
		const deltaKg =
			previousWeightKg !== null
				? Number((params.newWeightKg - previousWeightKg).toFixed(2))
				: null;

		mockState.detailExtensionsByEncounterId.set(enc.encounterId, {
			...ext,
			weightSummary: {
				latestWeightKg: params.newWeightKg,
				previousWeightKg,
				deltaKg,
				latestMeasuredAt: params.measuredAt,
			},
		});
	}
}

function resolveActorDisplayName(
	staffId: number,
	board: QueueBoardResponse,
): string {
	const roster = getEmployeeRosterSnapshotSync();
	const matchedEmployee = roster.employees.find(
		(emp) => emp.employeeId === staffId,
	);
	if (matchedEmployee) {
		return matchedEmployee.fullName;
	}
	return resolveVetName(staffId, board);
}

function isSafetyConfirmRole(role: EncounterActorRoleDto): boolean {
	return role === "ADMIN" || role === "CLINIC_OWNER" || role === "VETERINARIAN";
}

function isSafetyWriteRole(role: EncounterActorRoleDto): boolean {
	return isSafetyConfirmRole(role) || role === "VET_ASSISTANT";
}

function assertCanConfirmSafetyRole(role: EncounterActorRoleDto): void {
	if (!isSafetyConfirmRole(role)) {
		throw new Error(
			"เฉพาะสัตวแพทย์หรือผู้มีสิทธิ์ดูแลระบบเท่านั้นที่สามารถยืนยันหรือปรับสถานะรายการความปลอดภัยได้",
		);
	}
}

function assertCanWriteSafetyRole(role: EncounterActorRoleDto): void {
	if (!isSafetyWriteRole(role)) {
		throw new Error("บทบาทปัจจุบันไม่มีสิทธิ์บันทึกข้อมูลในเวชระเบียน");
	}
}

function requireEditableTab2Encounter(params: {
	encounterId: number;
	allowClosed?: boolean;
}): {
	readonly encounter: EncounterListItemDto;
	readonly board: QueueBoardResponse;
} {
	const board = getQueueBoardSnapshotSync();
	syncEncountersFromQueueBoardInStore(board);

	const encounter = mockState.encounters.find(
		(row) => row.encounterId === params.encounterId,
	);
	if (!encounter) {
		throw new Error("ENCOUNTER_NOT_FOUND");
	}
	if (encounter.encounterStatus === "CANCELLED") {
		throw new Error("ไม่สามารถแก้ไขข้อมูลในเคสที่ยกเลิกไปแล้วได้");
	}
	if (encounter.encounterStatus === "CLOSED" && !params.allowClosed) {
		throw new Error("เคสนี้ลงนามปิดแล้ว ไม่สามารถแก้ไขข้อมูลได้โดยตรง");
	}

	const allergyRecords = getPetAllergyRecordsSnapshotSync(encounter.petId);
	if (
		encounter.petStatus === "DECEASED" ||
		allergyRecords.petStatus === "DECEASED"
	) {
		throw new Error("สัตว์เลี้ยงมีสถานะเสียชีวิตแล้ว ระบบปิดการบันทึกรายการใหม่");
	}

	return { encounter, board };
}

function commitSafetySideEffects(params: {
	encounter: EncounterListItemDto;
	board: QueueBoardResponse;
	safetySnapshot: PetAllergyRecordsResponse;
	reviewedByName: string | null;
	nowIso: string;
}): EncounterMutationResponse {
	const existingExt = getOrInitializeDetailExtension(
		params.encounter,
		params.board,
	);

	mockState.detailExtensionsByEncounterId.set(params.encounter.encounterId, {
		...existingExt,
		safetyReviewedAt:
			params.reviewedByName !== null
				? params.nowIso
				: existingExt.safetyReviewedAt,
		safetyReviewedByName:
			params.reviewedByName ?? existingExt.safetyReviewedByName,
		closeReadiness: {
			...existingExt.closeReadiness,
			hasSafetyAssessment:
				params.safetySnapshot.allergyAssessmentStatus !== "UNASSESSED" &&
				params.safetySnapshot.conditionAssessmentStatus !== "UNASSESSED",
		},
	});

	const updatedEncounter: EncounterListItemDto = encounterListItemSchema.parse({
		...params.encounter,
		allergyAssessmentStatus: params.safetySnapshot.allergyAssessmentStatus,
		conditionAssessmentStatus: params.safetySnapshot.conditionAssessmentStatus,
		updatedAt: params.nowIso,
	});

	mockState.encounters = mockState.encounters.map((row) =>
		row.encounterId === params.encounter.encounterId ? updatedEncounter : row,
	);

	if (params.encounter.queueEntryId !== null) {
		mockState.isSyncingWithQueue = true;
		try {
			syncQueueEntrySafetyFromEncounterInStore({
				queueEntryId: params.encounter.queueEntryId,
				allergyAssessmentStatus: params.safetySnapshot.allergyAssessmentStatus,
				conditionAssessmentStatus:
					params.safetySnapshot.conditionAssessmentStatus,
			});
		} finally {
			mockState.isSyncingWithQueue = false;
		}
	}

	return encounterMutationResponseSchema.parse({
		encounter: structuredClone(updatedEncounter),
		summary: computeEncountersSummary(),
	});
}

export async function getPetEncounterNavigationTargetInStore(
	rawInput: EncounterPetNavigationTargetQueryInput,
): Promise<PetEncounterNavigationTargetDto> {
	const parsed = encounterPetNavigationTargetQuerySchema.parse(rawInput);
	const board = getQueueBoardSnapshotSync();
	syncEncountersFromQueueBoardInStore(board);

	if (parsed.encounterCode) {
		const matchedByCode = mockState.encounters.find(
			(row) => row.encounterNumber === parsed.encounterCode,
		);
		if (matchedByCode) {
			return petEncounterNavigationTargetSchema.parse({
				encounterId: matchedByCode.encounterId,
				encounterNumber: matchedByCode.encounterNumber,
				encounterStatus: matchedByCode.encounterStatus,
				matchType: "CODED_ENCOUNTER",
			});
		}
	}

	const activeEncounter = [...mockState.encounters]
		.filter(
			(row) =>
				row.petId === parsed.petId &&
				row.encounterStatus !== "CLOSED" &&
				row.encounterStatus !== "CANCELLED",
		)
		.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0];

	if (activeEncounter) {
		return petEncounterNavigationTargetSchema.parse({
			encounterId: activeEncounter.encounterId,
			encounterNumber: activeEncounter.encounterNumber,
			encounterStatus: activeEncounter.encounterStatus,
			matchType: "ACTIVE_ENCOUNTER",
		});
	}

	return petEncounterNavigationTargetSchema.parse({
		encounterId: null,
		encounterNumber: null,
		encounterStatus: null,
		matchType: "NONE",
	});
}

export async function createEncounterPetAllergyInStore(
	rawInput: EncounterCreatePetAllergyInput,
): Promise<EncounterMutationResponse> {
	const parsed = encounterCreatePetAllergyInputSchema.parse(rawInput);
	assertCanWriteSafetyRole(parsed.actorRole);
	const { encounter, board } = requireEditableTab2Encounter({
		encounterId: parsed.encounterId,
	});

	if (parsed.actorRole === "VET_ASSISTANT") {
		if (parsed.payload.verificationStatus !== "SUSPECTED") {
			throw new Error(
				"ผู้ช่วยสัตวแพทย์สามารถบันทึกประวัติแพ้ได้เฉพาะสถานะรอยืนยัน (SUSPECTED)",
			);
		}
		if (
			parsed.payload.dataSource !== "OWNER_REPORTED" &&
			parsed.payload.dataSource !== "EXTERNAL_RECORD"
		) {
			throw new Error(
				"ผู้ช่วยสัตวแพทย์สามารถบันทึกแหล่งข้อมูลเฉพาะคำบอกเล่าเจ้าของหรือเอกสารจากคลินิกอื่นเท่านั้น",
			);
		}
	}

	const actorName = resolveActorDisplayName(parsed.actorStaffId, board);
	const nowIso = getBangkokNowIso();
	const isConfirmedByVet =
		isSafetyConfirmRole(parsed.actorRole) &&
		parsed.payload.verificationStatus === "CONFIRMED";

	const matchedProduct =
		parsed.payload.productId != null
			? (getPharmacyProductsSnapshotSync({ status: "ACTIVE" }).find(
					(product) => product.productId === parsed.payload.productId,
				) ?? null)
			: null;

	const { snapshot } = createPetAllergyInAllergyStore({
		input: {
			...parsed.payload,
			petId: encounter.petId,
			productId: matchedProduct ? matchedProduct.productId : null,
			relatedProductName:
				parsed.payload.relatedProductName ??
				(matchedProduct ? matchedProduct.productName : null),
			encounterCode: parsed.payload.encounterCode ?? encounter.encounterNumber,
		},
		recordedByName: actorName,
		markReviewedByVet: isConfirmedByVet,
	});

	return commitSafetySideEffects({
		encounter,
		board,
		safetySnapshot: snapshot,
		reviewedByName: isConfirmedByVet ? actorName : null,
		nowIso,
	});
}

export async function updateEncounterPetAllergyStatusInStore(
	rawInput: EncounterUpdatePetAllergyStatusInput,
): Promise<EncounterMutationResponse> {
	const parsed = encounterUpdatePetAllergyStatusInputSchema.parse(rawInput);
	assertCanConfirmSafetyRole(parsed.actorRole);
	const { encounter, board } = requireEditableTab2Encounter({
		encounterId: parsed.encounterId,
	});
	const actorName = resolveActorDisplayName(parsed.actorStaffId, board);
	const nowIso = getBangkokNowIso();

	const { snapshot } = updatePetAllergyStatusInAllergyStore({
		input: {
			...parsed.payload,
			petId: encounter.petId,
		},
		verifiedByName: actorName,
	});

	return commitSafetySideEffects({
		encounter,
		board,
		safetySnapshot: snapshot,
		reviewedByName: actorName,
		nowIso,
	});
}

export async function createEncounterChronicConditionInStore(
	rawInput: EncounterCreatePetChronicConditionInput,
): Promise<EncounterMutationResponse> {
	const parsed = encounterCreatePetChronicConditionInputSchema.parse(rawInput);
	assertCanWriteSafetyRole(parsed.actorRole);
	const { encounter, board } = requireEditableTab2Encounter({
		encounterId: parsed.encounterId,
	});

	if (parsed.actorRole === "VET_ASSISTANT") {
		if (parsed.payload.conditionStatus !== "SUSPECTED") {
			throw new Error(
				"ผู้ช่วยสัตวแพทย์สามารถบันทึกโรคประจำตัวเบื้องต้นได้เฉพาะสถานะสงสัย / รอยืนยัน",
			);
		}
		if (
			parsed.payload.dataSource !== "OWNER_REPORTED" &&
			parsed.payload.dataSource !== "EXTERNAL_RECORD"
		) {
			throw new Error(
				"ผู้ช่วยสัตวแพทย์สามารถบันทึกแหล่งข้อมูลเฉพาะคำบอกเล่าเจ้าของหรือเอกสารจากคลินิกอื่นเท่านั้น",
			);
		}
	}

	const actorName = resolveActorDisplayName(parsed.actorStaffId, board);
	const nowIso = getBangkokNowIso();
	const isReviewedByVet = isSafetyConfirmRole(parsed.actorRole);
	const isInClinicDataSource =
		parsed.payload.dataSource === "CLINICIAN_OBSERVED" ||
		parsed.payload.dataSource === "TEST_CONFIRMED";

	const resolvedDiagnosedByStaffId = isInClinicDataSource
		? (parsed.payload.diagnosedByStaffId ?? encounter.veterinarianId)
		: null;
	const resolvedDiagnosedByName = isInClinicDataSource
		? resolveActorDisplayName(
				resolvedDiagnosedByStaffId ?? encounter.veterinarianId,
				board,
			)
		: parsed.payload.diagnosedByName;
	const resolvedExternalClinicName = isInClinicDataSource
		? null
		: parsed.payload.externalClinicName;

	const { snapshot } = createPetChronicConditionInAllergyStore({
		input: {
			...parsed.payload,
			petId: encounter.petId,
			diagnosedByStaffId: resolvedDiagnosedByStaffId,
			diagnosedByName: resolvedDiagnosedByName,
			externalClinicName: resolvedExternalClinicName,
			encounterCode: parsed.payload.encounterCode ?? encounter.encounterNumber,
		},
		recordedByName: actorName,
		markReviewedByVet: isReviewedByVet,
	});

	return commitSafetySideEffects({
		encounter,
		board,
		safetySnapshot: snapshot,
		reviewedByName: isReviewedByVet ? actorName : null,
		nowIso,
	});
}

export async function updateEncounterChronicConditionStatusInStore(
	rawInput: EncounterUpdatePetChronicConditionStatusInput,
): Promise<EncounterMutationResponse> {
	const parsed =
		encounterUpdatePetChronicConditionStatusInputSchema.parse(rawInput);
	assertCanConfirmSafetyRole(parsed.actorRole);
	const { encounter, board } = requireEditableTab2Encounter({
		encounterId: parsed.encounterId,
	});
	const actorName = resolveActorDisplayName(parsed.actorStaffId, board);
	const nowIso = getBangkokNowIso();

	const { snapshot } = updatePetChronicConditionStatusInAllergyStore({
		input: {
			...parsed.payload,
			petId: encounter.petId,
		},
		reviewedByName: actorName,
	});

	return commitSafetySideEffects({
		encounter,
		board,
		safetySnapshot: snapshot,
		reviewedByName: actorName,
		nowIso,
	});
}

export async function createEncounterMedicalAlertInStore(
	rawInput: EncounterCreatePetMedicalAlertInput,
): Promise<EncounterMutationResponse> {
	const parsed = encounterCreatePetMedicalAlertInputSchema.parse(rawInput);
	assertCanConfirmSafetyRole(parsed.actorRole);
	const { encounter, board } = requireEditableTab2Encounter({
		encounterId: parsed.encounterId,
	});
	const actorName = resolveActorDisplayName(parsed.actorStaffId, board);
	const nowIso = getBangkokNowIso();

	const { snapshot } = createPetMedicalAlertInAllergyStore({
		input: {
			...parsed.payload,
			petId: encounter.petId,
			encounterCode: parsed.payload.encounterCode ?? encounter.encounterNumber,
		},
		reviewedByName: actorName,
	});

	return commitSafetySideEffects({
		encounter,
		board,
		safetySnapshot: snapshot,
		reviewedByName: actorName,
		nowIso,
	});
}

export async function deactivateEncounterMedicalAlertInStore(
	rawInput: EncounterDeactivatePetMedicalAlertInput,
): Promise<EncounterMutationResponse> {
	const parsed = encounterDeactivatePetMedicalAlertInputSchema.parse(rawInput);
	assertCanConfirmSafetyRole(parsed.actorRole);
	const { encounter, board } = requireEditableTab2Encounter({
		encounterId: parsed.encounterId,
	});
	const actorName = resolveActorDisplayName(parsed.actorStaffId, board);
	const nowIso = getBangkokNowIso();

	const { snapshot } = deactivatePetMedicalAlertInAllergyStore({
		input: {
			...parsed.payload,
			petId: encounter.petId,
		},
		deactivatedByName: actorName,
	});

	return commitSafetySideEffects({
		encounter,
		board,
		safetySnapshot: snapshot,
		reviewedByName: actorName,
		nowIso,
	});
}

export async function createEncounterVaccinePlanInStore(
	rawInput: EncounterCreatePetVaccinePlanInput,
): Promise<EncounterMutationResponse> {
	const parsed = encounterCreatePetVaccinePlanInputSchema.parse(rawInput);
	assertCanWriteSafetyRole(parsed.actorRole);
	const { encounter, board } = requireEditableTab2Encounter({
		encounterId: parsed.encounterId,
	});
	const actorName = resolveActorDisplayName(parsed.actorStaffId, board);
	const nowIso = getBangkokNowIso();

	const { created } = createPetVaccinePlanInVaccineStore({
		input: {
			...parsed.payload,
			petId: encounter.petId,
		},
		plannedByName: actorName,
	});

	upsertVaccinePlanFromClinicalInAppointmentStore({
		plan: created,
		party: {
			petId: encounter.petId,
			petCode: encounter.petCode,
			petName: encounter.petName,
			speciesName: encounter.speciesName,
			speciesGroup: encounter.speciesGroup,
			breedName: encounter.breedName,
			petStatus: encounter.petStatus,
			ownerId: encounter.ownerId,
			ownerName: encounter.ownerName,
			ownerPhone: encounter.ownerPhone,
		},
	});

	const updatedEncounter: EncounterListItemDto = encounterListItemSchema.parse({
		...encounter,
		updatedAt: nowIso,
	});
	mockState.encounters = mockState.encounters.map((row) =>
		row.encounterId === encounter.encounterId ? updatedEncounter : row,
	);

	return encounterMutationResponseSchema.parse({
		encounter: structuredClone(updatedEncounter),
		summary: computeEncountersSummary(),
	});
}

export async function skipEncounterVaccinePlanInStore(
	rawInput: EncounterSkipPetVaccinePlanInput,
): Promise<EncounterMutationResponse> {
	const parsed = encounterSkipPetVaccinePlanInputSchema.parse(rawInput);
	assertCanConfirmSafetyRole(parsed.actorRole);
	const { encounter } = requireEditableTab2Encounter({
		encounterId: parsed.encounterId,
	});
	const nowIso = getBangkokNowIso();

	const { updated } = skipPetVaccinePlanInVaccineStore({
		input: {
			...parsed.payload,
			petId: encounter.petId,
		},
	});

	syncVaccinePlanStatusFromClinicalInAppointmentStore({
		petId: encounter.petId,
		vaccinationPlanId: updated.planId,
		itemName: updated.itemName,
		planStatus: "SKIPPED",
		reason: parsed.payload.reason,
	});

	const updatedEncounter: EncounterListItemDto = encounterListItemSchema.parse({
		...encounter,
		updatedAt: nowIso,
	});
	mockState.encounters = mockState.encounters.map((row) =>
		row.encounterId === encounter.encounterId ? updatedEncounter : row,
	);

	return encounterMutationResponseSchema.parse({
		encounter: structuredClone(updatedEncounter),
		summary: computeEncountersSummary(),
	});
}

export async function administerEncounterVaccineInStore(
	rawInput: EncounterAdministerPetVaccineInput,
): Promise<EncounterMutationResponse> {
	const parsed = encounterAdministerPetVaccineInputSchema.parse(rawInput);
	assertCanWriteSafetyRole(parsed.actorRole);
	const { encounter, board } = requireEditableTab2Encounter({
		encounterId: parsed.encounterId,
	});
	const actorName = resolveActorDisplayName(parsed.actorStaffId, board);
	const nowIso = getBangkokNowIso();

	const responsibleVetName =
		parsed.payload.source === "IN_CLINIC" &&
		parsed.payload.responsibleVeterinarianId !== null
			? resolveVetName(parsed.payload.responsibleVeterinarianId, board)
			: parsed.payload.source === "IN_CLINIC"
				? encounter.veterinarianName
				: null;

	let serviceNameSnapshot: string | null = null;
	let unitPriceSnapshot: number | null = null;
	if (
		parsed.payload.source === "IN_CLINIC" &&
		parsed.payload.serviceCatalogId !== null
	) {
		const catalogs = getCoreCatalogsSnapshot();
		const prices = getCorePricesSnapshot();
		const matchedService = catalogs.find(
			(item) =>
				item.serviceCatalogId === parsed.payload.serviceCatalogId &&
				item.status === "ACTIVE",
		);
		if (!matchedService) {
			throw new Error("ไม่พบรายการบริการที่ใช้งานได้ในแค็ตตาล็อกกลางของคลินิก");
		}
		serviceNameSnapshot = matchedService.serviceName;
		const activePrice = prices.find(
			(price) =>
				price.serviceCatalogId === matchedService.serviceCatalogId &&
				price.status === "ACTIVE",
		);
		unitPriceSnapshot = activePrice?.unitPrice ?? 0;
	}

	const pharmacyValidation =
		parsed.payload.source === "IN_CLINIC" &&
		parsed.payload.productId !== null &&
		parsed.payload.lotId !== null &&
		parsed.payload.qtyDispensed !== null
			? validateInClinicVaccineDispenseInPharmacyStore({
					productId: parsed.payload.productId,
					lotId: parsed.payload.lotId,
					qtyDispensed: parsed.payload.qtyDispensed,
					administeredDate: parsed.payload.administeredDate,
				})
			: null;

	const fulfilledPlanBackup =
		parsed.payload.fulfilledPlanId !== null
			? (getPetVaccineBookSnapshotSync(encounter.petId).plans.find(
					(plan) => plan.planId === parsed.payload.fulfilledPlanId,
				) ?? null)
			: null;

	const result = administerVaccineInVaccineStore({
		input: {
			...parsed.payload,
			petId: encounter.petId,
			lotNumber: pharmacyValidation
				? pharmacyValidation.lot.lotNumber
				: parsed.payload.lotNumber,
			expiryDate: pharmacyValidation
				? pharmacyValidation.lot.expiryDate
				: parsed.payload.expiryDate,
			manufacturer: pharmacyValidation
				? (pharmacyValidation.product.manufacturerName ??
					parsed.payload.manufacturer)
				: parsed.payload.manufacturer,
		},
		encounterCode: encounter.encounterNumber,
		administeredByName: actorName,
		responsibleVetName,
		serviceNameSnapshot,
		unitPriceSnapshot,
		administeredAtIso: nowIso,
	});

	if (
		pharmacyValidation &&
		parsed.payload.productId !== null &&
		parsed.payload.lotId !== null &&
		parsed.payload.qtyDispensed !== null
	) {
		try {
			const dispenseResult = dispenseInClinicVaccineInPharmacyStore({
				productId: parsed.payload.productId,
				lotId: parsed.payload.lotId,
				qtyDispensed: parsed.payload.qtyDispensed,
				encounterId: encounter.encounterId,
				petId: encounter.petId,
				vaccinationRecordId: result.createdRecord.recordId,
				administeredDate: parsed.payload.administeredDate,
				dispensedByName: actorName,
				preventiveItemName: parsed.payload.itemName,
			});
			attachPharmacyDispenseToVaccineRecordInVaccineStore({
				petId: encounter.petId,
				recordId: result.createdRecord.recordId,
				dispensingItemId: dispenseResult.dispensingItem.dispensingItemId,
				dispensingNumber: dispenseResult.dispensing.dispensingNumber,
				dispensedQty: dispenseResult.dispensingItem.qtyDispensed,
				dispensedUnit: dispenseResult.dispensingItem.unitNameSnapshot,
			});
		} catch (error) {
			rollbackVaccineRecordCreationInVaccineStore({
				petId: encounter.petId,
				recordId: result.createdRecord.recordId,
				fulfilledPlanBackup,
				createdNextPlanId: result.createdNextPlan?.planId ?? null,
			});
			throw error;
		}
	}

	if (
		parsed.payload.source === "IN_CLINIC" &&
		parsed.payload.serviceCatalogId !== null &&
		serviceNameSnapshot !== null
	) {
		const unitPrice = unitPriceSnapshot ?? 0;
		const charge = encounterLinkedServiceChargeSchema.parse({
			serviceChargeId: mockState.nextServiceChargeId,
			encounterId: encounter.encounterId,
			serviceCatalogId: parsed.payload.serviceCatalogId,
			serviceNameSnapshot,
			unitPriceSnapshot: unitPrice,
			quantity: 1,
			lineTotal: unitPrice,
			linkedVaccineRecordId: result.createdRecord.recordId,
			sourceKind: "VACCINATION",
			isBillable: true,
			notes: null,
			recordedByName: actorName,
			createdAt: nowIso,
		});
		mockState.nextServiceChargeId += 1;
		const currentCharges =
			mockState.vaccineServiceChargesByEncounterId.get(encounter.encounterId) ??
			[];
		mockState.vaccineServiceChargesByEncounterId.set(encounter.encounterId, [
			...currentCharges,
			charge,
		]);
	}

	if (result.fulfilledPlan) {
		syncVaccinePlanStatusFromClinicalInAppointmentStore({
			petId: encounter.petId,
			vaccinationPlanId: result.fulfilledPlan.planId,
			itemName: result.fulfilledPlan.itemName,
			planStatus: "COMPLETED",
			reason: null,
		});
	}

	if (result.createdNextPlan) {
		upsertVaccinePlanFromClinicalInAppointmentStore({
			plan: result.createdNextPlan,
			party: {
				petId: encounter.petId,
				petCode: encounter.petCode,
				petName: encounter.petName,
				speciesName: encounter.speciesName,
				speciesGroup: encounter.speciesGroup,
				breedName: encounter.breedName,
				petStatus: encounter.petStatus,
				ownerId: encounter.ownerId,
				ownerName: encounter.ownerName,
				ownerPhone: encounter.ownerPhone,
			},
		});
	}

	const updatedEncounter: EncounterListItemDto = encounterListItemSchema.parse({
		...encounter,
		updatedAt: nowIso,
	});
	mockState.encounters = mockState.encounters.map((row) =>
		row.encounterId === encounter.encounterId ? updatedEncounter : row,
	);

	return encounterMutationResponseSchema.parse({
		encounter: structuredClone(updatedEncounter),
		summary: computeEncountersSummary(),
	});
}

export async function reportEncounterVaccineAdverseReactionInStore(
	rawInput: EncounterReportVaccineAdverseReactionInput,
): Promise<EncounterMutationResponse> {
	const parsed =
		encounterReportVaccineAdverseReactionInputSchema.parse(rawInput);
	assertCanConfirmSafetyRole(parsed.actorRole);
	const { encounter, board } = requireEditableTab2Encounter({
		encounterId: parsed.encounterId,
		allowClosed: true,
	});
	const actorName = resolveActorDisplayName(parsed.actorStaffId, board);
	const nowIso = getBangkokNowIso();

	const { updatedRecord } = reportAdverseReactionInVaccineStore({
		input: {
			...parsed.payload,
			petId: encounter.petId,
		},
	});

	let latestSafety = getPetAllergyRecordsSnapshotSync(encounter.petId);
	if (parsed.payload.addToAllergyList) {
		const { snapshot } = createPetAllergyInAllergyStore({
			input: {
				petId: encounter.petId,
				allergyType: "VACCINE",
				allergenName: updatedRecord.itemName,
				productId: updatedRecord.productId ?? null,
				relatedProductName: updatedRecord.lotNumber
					? `${updatedRecord.itemName} (Lot ${updatedRecord.lotNumber})`
					: null,
				reactionDescription: parsed.payload.reactionSummary,
				severity: parsed.payload.severity,
				dataSource: "CLINICIAN_OBSERVED",
				verificationStatus: "CONFIRMED",
				identifiedDate: nowIso.slice(0, 10),
				notes: parsed.payload.notes,
				encounterCode: updatedRecord.encounterCode ?? encounter.encounterNumber,
			},
			recordedByName: actorName,
			markReviewedByVet: true,
		});
		latestSafety = snapshot;
	}

	if (encounter.encounterStatus === "CLOSED") {
		const amendment = encounterClinicalAmendmentItemSchema.parse({
			amendmentId: mockState.nextAmendmentId,
			encounterId: encounter.encounterId,
			targetSection: "OTHER",
			amendmentReason: `รายงานอาการไม่พึงประสงค์หลังฉีดวัคซีน (${updatedRecord.itemName})`,
			amendmentContent: [
				`อาการที่พบ: ${parsed.payload.reactionSummary}`,
				parsed.payload.notes ? `หมายเหตุเพิ่มเติม: ${parsed.payload.notes}` : null,
				parsed.payload.addToAllergyList
					? "ดำเนินการเพิ่มรายการเข้าประวัติการแพ้วัคซีนของสัตว์เลี้ยงแล้ว"
					: null,
			]
				.filter(Boolean)
				.join(" · "),
			amendedByName: actorName,
			createdAt: nowIso,
		});
		mockState.nextAmendmentId += 1;
		const existingAmendments =
			mockState.amendmentsByEncounterId.get(encounter.encounterId) ?? [];
		mockState.amendmentsByEncounterId.set(encounter.encounterId, [
			amendment,
			...existingAmendments,
		]);
	}

	return commitSafetySideEffects({
		encounter,
		board,
		safetySnapshot: latestSafety,
		reviewedByName: actorName,
		nowIso,
	});
}

function roundBahtAmount(value: number): number {
	return Math.round(value * 100) / 100;
}

function assertCanManageMedicationOrderRole(role: EncounterActorRoleDto): void {
	if (!isSafetyConfirmRole(role)) {
		throw new Error(
			"เฉพาะสัตวแพทย์หรือเจ้าของคลินิกเท่านั้นที่สามารถบันทึกบริการ ยาใช้ในห้องตรวจ หรือออกใบสั่งยาได้",
		);
	}
}

function commitEncounterMedicationMutation(
	encounter: EncounterListItemDto,
	nowIso: string,
): EncounterMutationResponse {
	const updatedEncounter: EncounterListItemDto = encounterListItemSchema.parse({
		...encounter,
		updatedAt: nowIso,
	});
	mockState.encounters = mockState.encounters.map((row) =>
		row.encounterId === encounter.encounterId ? updatedEncounter : row,
	);
	return encounterMutationResponseSchema.parse({
		encounter: structuredClone(updatedEncounter),
		summary: computeEncountersSummary(),
	});
}

function buildPrescriptionNumber(
	todayIso: string,
	sequenceNumber: number,
): string {
	const yearMonth = todayIso.slice(0, 7).replace("-", "");
	const seq = String(sequenceNumber).padStart(4, "0");
	return `RX-${yearMonth}-OP${seq}`;
}

export async function addEncounterClinicServiceInStore(
	rawInput: AddEncounterClinicServiceInput,
): Promise<EncounterMutationResponse> {
	const parsed = addEncounterClinicServiceInputSchema.parse(rawInput);
	assertCanManageMedicationOrderRole(parsed.actorRole);
	const { encounter, board } = requireEditableTab2Encounter({
		encounterId: parsed.encounterId,
	});
	const actorName = resolveActorDisplayName(parsed.actorStaffId, board);
	const nowIso = getBangkokNowIso();

	const serviceCatalog = getCoreCatalogsSnapshot().find(
		(svc) =>
			svc.serviceCatalogId === parsed.serviceCatalogId &&
			svc.status === "ACTIVE",
	);
	if (!serviceCatalog) {
		throw new Error("ไม่พบรายการบริการที่เลือกในทะเบียนบริการหลักของคลินิก");
	}

	const activePrice = getCorePricesSnapshot().find(
		(price) =>
			price.serviceCatalogId === serviceCatalog.serviceCatalogId &&
			price.status === "ACTIVE",
	);
	const unitPrice = activePrice?.unitPrice ?? 0;

	const charge = encounterLinkedServiceChargeSchema.parse({
		serviceChargeId: mockState.nextServiceChargeId,
		encounterId: encounter.encounterId,
		serviceCatalogId: serviceCatalog.serviceCatalogId,
		serviceNameSnapshot: serviceCatalog.serviceName,
		unitPriceSnapshot: unitPrice,
		quantity: parsed.quantity,
		lineTotal: roundBahtAmount(unitPrice * parsed.quantity),
		linkedVaccineRecordId: null,
		sourceKind: "CLINIC_SERVICE",
		isBillable: true,
		notes: parsed.notes?.trim() || null,
		recordedByName: actorName,
		createdAt: nowIso,
	});
	mockState.nextServiceChargeId += 1;

	const existingCharges =
		mockState.clinicServiceChargesByEncounterId.get(encounter.encounterId) ??
		[];
	mockState.clinicServiceChargesByEncounterId.set(encounter.encounterId, [
		...existingCharges,
		charge,
	]);

	return commitEncounterMedicationMutation(encounter, nowIso);
}

export async function removeEncounterClinicServiceInStore(
	rawInput: RemoveEncounterClinicServiceInput,
): Promise<EncounterMutationResponse> {
	const parsed = removeEncounterClinicServiceInputSchema.parse(rawInput);
	assertCanManageMedicationOrderRole(parsed.actorRole);
	const { encounter } = requireEditableTab2Encounter({
		encounterId: parsed.encounterId,
	});
	const nowIso = getBangkokNowIso();

	const existingCharges =
		mockState.clinicServiceChargesByEncounterId.get(encounter.encounterId) ??
		[];
	const exists = existingCharges.some(
		(item) => item.serviceChargeId === parsed.serviceChargeId,
	);
	if (!exists) {
		throw new Error("ไม่พบรายการค่าบริการในห้องตรวจที่ต้องการลบ");
	}

	mockState.clinicServiceChargesByEncounterId.set(
		encounter.encounterId,
		existingCharges.filter(
			(item) => item.serviceChargeId !== parsed.serviceChargeId,
		),
	);

	return commitEncounterMedicationMutation(encounter, nowIso);
}

export async function recordEncounterInClinicMedicationInStore(
	rawInput: RecordEncounterInClinicMedicationInput,
): Promise<EncounterMutationResponse> {
	const parsed = recordEncounterInClinicMedicationInputSchema.parse(rawInput);
	assertCanManageMedicationOrderRole(parsed.actorRole);
	const { encounter, board } = requireEditableTab2Encounter({
		encounterId: parsed.encounterId,
	});
	const actorName = resolveActorDisplayName(parsed.actorStaffId, board);
	const nowIso = getBangkokNowIso();

	const product = getPharmacyProductsSnapshotSync({ status: "ACTIVE" }).find(
		(item) => item.productId === parsed.productId,
	);
	if (!product) {
		throw new Error("ไม่พบยาหรือเวชภัณฑ์ที่เลือกในทะเบียนสินค้าคลังยา");
	}

	const entry = encounterInClinicMedicationSchema.parse({
		inClinicMedicationId: mockState.nextInClinicMedicationId,
		encounterId: encounter.encounterId,
		petId: encounter.petId,
		productId: product.productId,
		productNameSnapshot: product.productName,
		genericNameSnapshot: product.genericName,
		productCategory: product.productCategory,
		qtyUsed: parsed.qtyUsed,
		unitNameSnapshot: product.baseUnit,
		unitPriceSnapshot: product.sellingPrice,
		lineTotal: parsed.isBillable
			? roundBahtAmount(parsed.qtyUsed * product.sellingPrice)
			: 0,
		isBillable: parsed.isBillable,
		syncStatus: "PENDING_PHARMACY_SYNC",
		notes: parsed.notes?.trim() || null,
		recordedByName: actorName,
		createdAt: nowIso,
	});
	mockState.nextInClinicMedicationId += 1;

	const existingMeds =
		mockState.inClinicMedicationsByEncounterId.get(encounter.encounterId) ?? [];
	mockState.inClinicMedicationsByEncounterId.set(encounter.encounterId, [
		...existingMeds,
		entry,
	]);

	return commitEncounterMedicationMutation(encounter, nowIso);
}

export async function toggleEncounterInClinicMedicationBillableInStore(
	rawInput: ToggleEncounterInClinicMedicationBillableInput,
): Promise<EncounterMutationResponse> {
	const parsed =
		toggleEncounterInClinicMedicationBillableInputSchema.parse(rawInput);
	assertCanManageMedicationOrderRole(parsed.actorRole);
	const { encounter } = requireEditableTab2Encounter({
		encounterId: parsed.encounterId,
	});
	const nowIso = getBangkokNowIso();

	const existingMeds =
		mockState.inClinicMedicationsByEncounterId.get(encounter.encounterId) ?? [];
	let found = false;
	const updatedMeds = existingMeds.map((item) => {
		if (item.inClinicMedicationId !== parsed.inClinicMedicationId) {
			return item;
		}
		if (item.syncStatus === "CANCELLED") {
			throw new Error("รายการนี้ถูกยกเลิกแล้ว ไม่สามารถเปลี่ยนสถานะคิดเงินได้");
		}
		found = true;
		return encounterInClinicMedicationSchema.parse({
			...item,
			isBillable: parsed.isBillable,
			lineTotal: parsed.isBillable
				? roundBahtAmount(item.qtyUsed * item.unitPriceSnapshot)
				: 0,
		});
	});

	if (!found) {
		throw new Error("ไม่พบรายการยาหรือเวชภัณฑ์ในห้องตรวจที่ต้องการปรับสถานะ");
	}

	mockState.inClinicMedicationsByEncounterId.set(
		encounter.encounterId,
		updatedMeds,
	);
	return commitEncounterMedicationMutation(encounter, nowIso);
}

export async function removeEncounterInClinicMedicationInStore(
	rawInput: RemoveEncounterInClinicMedicationInput,
): Promise<EncounterMutationResponse> {
	const parsed = removeEncounterInClinicMedicationInputSchema.parse(rawInput);
	assertCanManageMedicationOrderRole(parsed.actorRole);
	const { encounter } = requireEditableTab2Encounter({
		encounterId: parsed.encounterId,
	});
	const nowIso = getBangkokNowIso();

	const existingMeds =
		mockState.inClinicMedicationsByEncounterId.get(encounter.encounterId) ?? [];
	const target = existingMeds.find(
		(item) => item.inClinicMedicationId === parsed.inClinicMedicationId,
	);
	if (!target) {
		throw new Error("ไม่พบรายการยาหรือเวชภัณฑ์ในห้องตรวจที่ต้องการลบ");
	}
	if (target.syncStatus === "STOCK_DEDUCTED") {
		throw new Error("รายการนี้ถูกตัดสต็อกที่คลังยาแล้ว ไม่สามารถลบออกได้");
	}

	mockState.inClinicMedicationsByEncounterId.set(
		encounter.encounterId,
		existingMeds.filter(
			(item) => item.inClinicMedicationId !== parsed.inClinicMedicationId,
		),
	);

	return commitEncounterMedicationMutation(encounter, nowIso);
}

export async function createEncounterPrescriptionInStore(
	rawInput: CreateEncounterPrescriptionInput,
): Promise<EncounterMutationResponse> {
	const parsed = createEncounterPrescriptionInputSchema.parse(rawInput);
	assertCanManageMedicationOrderRole(parsed.actorRole);
	const { encounter, board } = requireEditableTab2Encounter({
		encounterId: parsed.encounterId,
	});
	const actorName = resolveActorDisplayName(parsed.actorStaffId, board);
	const nowIso = getBangkokNowIso();
	const activeProducts = getPharmacyProductsSnapshotSync({ status: "ACTIVE" });

	const prescriptionId = mockState.nextPrescriptionId;
	mockState.nextPrescriptionId += 1;
	const prescriptionNumber = buildPrescriptionNumber(
		mockState.referenceTodayIso,
		mockState.nextPrescriptionSequenceNumber,
	);
	mockState.nextPrescriptionSequenceNumber += 1;

	const items: EncounterPrescriptionItemDto[] = parsed.items.map((line) => {
		const product = activeProducts.find(
			(candidate) => candidate.productId === line.productId,
		);
		if (!product) {
			throw new Error("ไม่พบรายการยาบางตัวในทะเบียนคลังยาที่เปิดใช้งานอยู่");
		}
		const prescriptionItemId = mockState.nextPrescriptionItemId;
		mockState.nextPrescriptionItemId += 1;
		return encounterPrescriptionItemSchema.parse({
			prescriptionItemId,
			prescriptionId,
			productId: product.productId,
			productNameSnapshot: product.productName,
			genericNameSnapshot: product.genericName,
			orderedQty: line.orderedQty,
			unitNameSnapshot: product.baseUnit,
			unitPriceSnapshot: product.sellingPrice,
			dosageInstruction: line.dosageInstruction,
			frequency: line.frequency?.trim() || null,
			durationDays: line.durationDays ?? null,
			itemStatus: "PENDING",
			cancellationReason: null,
			notes: line.notes?.trim() || null,
			createdAt: nowIso,
		});
	});

	const prescription = encounterPrescriptionSchema.parse({
		prescriptionId,
		prescriptionNumber,
		encounterId: encounter.encounterId,
		petId: encounter.petId,
		prescribedById: parsed.actorStaffId,
		prescribedByName: actorName,
		prescribedAt: nowIso,
		prescriptionStatus: "PENDING_DISPENSE",
		cancellationReason: null,
		notes: parsed.notes?.trim() || null,
		items,
	});

	const existingPrescriptions =
		mockState.prescriptionsByEncounterId.get(encounter.encounterId) ?? [];
	mockState.prescriptionsByEncounterId.set(encounter.encounterId, [
		prescription,
		...existingPrescriptions,
	]);

	return commitEncounterMedicationMutation(encounter, nowIso);
}

export async function cancelEncounterPrescriptionInStore(
	rawInput: CancelEncounterPrescriptionInput,
): Promise<EncounterMutationResponse> {
	const parsed = cancelEncounterPrescriptionInputSchema.parse(rawInput);
	assertCanManageMedicationOrderRole(parsed.actorRole);
	const { encounter } = requireEditableTab2Encounter({
		encounterId: parsed.encounterId,
	});
	const nowIso = getBangkokNowIso();

	const existingPrescriptions =
		mockState.prescriptionsByEncounterId.get(encounter.encounterId) ?? [];
	let found = false;

	const updatedPrescriptions = existingPrescriptions.map((rx) => {
		if (rx.prescriptionId !== parsed.prescriptionId) {
			return rx;
		}
		found = true;
		if (rx.prescriptionStatus !== "PENDING_DISPENSE") {
			throw new Error("สามารถยกเลิกได้เฉพาะใบสั่งยาที่อยู่ในสถานะรอจัดจ่ายยาเท่านั้น");
		}
		return encounterPrescriptionSchema.parse({
			...rx,
			prescriptionStatus: "CANCELLED",
			cancellationReason: parsed.cancellationReason,
			items: rx.items.map((item) =>
				item.itemStatus === "PENDING"
					? {
							...item,
							itemStatus: "CANCELLED",
							cancellationReason: parsed.cancellationReason,
						}
					: item,
			),
		});
	});

	if (!found) {
		throw new Error("ไม่พบใบสั่งยาที่ต้องการยกเลิกในเคสนี้");
	}

	mockState.prescriptionsByEncounterId.set(
		encounter.encounterId,
		updatedPrescriptions,
	);
	return commitEncounterMedicationMutation(encounter, nowIso);
}

export async function cancelEncounterPrescriptionItemInStore(
	rawInput: CancelEncounterPrescriptionItemInput,
): Promise<EncounterMutationResponse> {
	const parsed = cancelEncounterPrescriptionItemInputSchema.parse(rawInput);
	assertCanManageMedicationOrderRole(parsed.actorRole);
	const { encounter } = requireEditableTab2Encounter({
		encounterId: parsed.encounterId,
	});
	const nowIso = getBangkokNowIso();

	const existingPrescriptions =
		mockState.prescriptionsByEncounterId.get(encounter.encounterId) ?? [];
	let foundItem = false;

	const updatedPrescriptions = existingPrescriptions.map((rx) => {
		if (rx.prescriptionId !== parsed.prescriptionId) {
			return rx;
		}
		if (
			rx.prescriptionStatus === "DISPENSED" ||
			rx.prescriptionStatus === "CANCELLED"
		) {
			throw new Error("ใบสั่งยานี้ดำเนินการเสร็จสิ้นหรือถูกยกเลิกไปแล้ว");
		}

		const nextItems = rx.items.map((item) => {
			if (item.prescriptionItemId !== parsed.prescriptionItemId) {
				return item;
			}
			foundItem = true;
			if (item.itemStatus !== "PENDING") {
				throw new Error("สามารถยกเลิกได้เฉพาะรายการยาที่ยังรอจัดจ่ายเท่านั้น");
			}
			return {
				...item,
				itemStatus: "CANCELLED" as const,
				cancellationReason: parsed.cancellationReason,
			};
		});

		const hasRemainingActiveItem = nextItems.some(
			(item) => item.itemStatus !== "CANCELLED",
		);

		return encounterPrescriptionSchema.parse({
			...rx,
			prescriptionStatus: hasRemainingActiveItem
				? rx.prescriptionStatus
				: "CANCELLED",
			cancellationReason: hasRemainingActiveItem
				? rx.cancellationReason
				: parsed.cancellationReason,
			items: nextItems,
		});
	});

	if (!foundItem) {
		throw new Error("ไม่พบรายการยาที่ต้องการยกเลิกในใบสั่งยานี้");
	}

	mockState.prescriptionsByEncounterId.set(
		encounter.encounterId,
		updatedPrescriptions,
	);
	return commitEncounterMedicationMutation(encounter, nowIso);
}

const DIAGNOSTIC_TYPE_NUMBER_CODE_MAP: Readonly<
	Record<DiagnosticTypeDto, string>
> = {
	HEMATOLOGY: "HM",
	BLOOD_CHEMISTRY: "CH",
	URINALYSIS: "UA",
	FECAL: "FC",
	CYTOLOGY_SKIN: "CY",
	TEST_KIT: "TK",
	XRAY: "XR",
	ULTRASOUND: "US",
	OTHER: "OT",
};

function buildDiagnosticOrderNumber(params: {
	todayIso: string;
	diagnosticType: DiagnosticTypeDto;
	sequenceNumber: number;
}): string {
	const yearMonth = params.todayIso.slice(0, 7).replace("-", "");
	const code = DIAGNOSTIC_TYPE_NUMBER_CODE_MAP[params.diagnosticType] ?? "OT";
	const seq = String(params.sequenceNumber).padStart(4, "0");
	return `LAB-${yearMonth}-${code}${seq}`.slice(
		0,
		DIAGNOSTIC_ORDER_NUMBER_MAX_LENGTH,
	);
}

function resolveCoreUnitPriceSnapshot(serviceCatalogId: number): number {
	const activePrice = getCorePricesSnapshot().find(
		(price) =>
			price.serviceCatalogId === serviceCatalogId && price.status === "ACTIVE",
	);
	return activePrice?.unitPrice ?? 0;
}

export function getDiagnosticCatalogsSnapshotSync(): DiagnosticCatalogListResponse {
	const catalogs = SEED_DIAGNOSTIC_CATALOG_DEFINITIONS.filter(
		(catalog) => catalog.status === "ACTIVE",
	).map((catalog) => ({
		...catalog,
		unitPrice: resolveCoreUnitPriceSnapshot(catalog.serviceCatalogId),
	}));

	return diagnosticCatalogListResponseSchema.parse({ catalogs });
}

export async function getDiagnosticCatalogsInStore(): Promise<DiagnosticCatalogListResponse> {
	return getDiagnosticCatalogsSnapshotSync();
}

function assertCanManageDiagnosticOrderRole(role: EncounterActorRoleDto): void {
	if (!isSafetyConfirmRole(role)) {
		throw new Error(
			"เฉพาะสัตวแพทย์หรือเจ้าของคลินิกเท่านั้นที่สามารถสั่งตรวจหรือยกเลิกคำสั่งตรวจวินิจฉัยได้",
		);
	}
}

function requireDiagnosticOrderEncounter(params: {
	encounterId: number;
	diagnosticOrderId: number;
}): {
	readonly encounter: EncounterListItemDto;
	readonly board: QueueBoardResponse;
	readonly orders: DiagnosticOrderItemDto[];
	readonly targetOrder: DiagnosticOrderItemDto;
} {
	const board = getQueueBoardSnapshotSync();
	syncEncountersFromQueueBoardInStore(board);

	const encounter = mockState.encounters.find(
		(row) => row.encounterId === params.encounterId,
	);
	if (!encounter) {
		throw new Error("ENCOUNTER_NOT_FOUND");
	}
	if (encounter.encounterStatus === "CANCELLED") {
		throw new Error("ไม่สามารถดำเนินการกับคำสั่งตรวจในเคสที่ยกเลิกไปแล้วได้");
	}

	const orders =
		mockState.diagnosticOrdersByEncounterId.get(encounter.encounterId) ?? [];
	const targetOrder = orders.find(
		(item) => item.diagnosticOrderId === params.diagnosticOrderId,
	);
	if (!targetOrder) {
		throw new Error("ไม่พบคำสั่งตรวจวินิจฉัยที่ระบุในเคสนี้");
	}

	return { encounter, board, orders, targetOrder };
}

function commitDiagnosticMutation(params: {
	encounter: EncounterListItemDto;
	orders: DiagnosticOrderItemDto[];
	nowIso: string;
}): EncounterMutationResponse {
	mockState.diagnosticOrdersByEncounterId.set(
		params.encounter.encounterId,
		params.orders,
	);
	return commitEncounterMedicationMutation(params.encounter, params.nowIso);
}

export async function createDiagnosticOrdersInStore(
	rawInput: CreateDiagnosticOrdersInput,
): Promise<EncounterMutationResponse> {
	const parsed = createDiagnosticOrdersInputSchema.parse(rawInput);
	assertCanManageDiagnosticOrderRole(parsed.actorRole);
	const { encounter, board } = requireEditableTab2Encounter({
		encounterId: parsed.encounterId,
	});

	const actorName = resolveActorDisplayName(parsed.actorStaffId, board);
	const nowIso = getBangkokNowIso();
	const catalogs = getDiagnosticCatalogsSnapshotSync().catalogs;
	const createdOrders: DiagnosticOrderItemDto[] = [];

	for (const requested of parsed.items) {
		const catalog = catalogs.find(
			(item) => item.diagnosticCatalogId === requested.diagnosticCatalogId,
		);
		if (!catalog) {
			throw new Error("ไม่พบรายการตรวจวินิจฉัยที่เลือกในคลังข้อมูลคลินิก");
		}
		const trimmedExternalLab = requested.externalLabName?.trim() || null;
		if (catalog.executionMode === "OUTSOURCED" && !trimmedExternalLab) {
			throw new Error(
				`กรุณาระบุชื่อห้องปฏิบัติการภายนอกสำหรับรายการ "${catalog.diagnosticName}"`,
			);
		}

		const unitPrice = resolveCoreUnitPriceSnapshot(catalog.serviceCatalogId);
		const created = diagnosticOrderItemSchema.parse({
			diagnosticOrderId: mockState.nextDiagnosticOrderId,
			orderNumber: buildDiagnosticOrderNumber({
				todayIso: mockState.referenceTodayIso,
				diagnosticType: catalog.diagnosticType,
				sequenceNumber: mockState.nextDiagnosticSequenceNumber,
			}),
			encounterId: encounter.encounterId,
			petId: encounter.petId,
			diagnosticCatalogId: catalog.diagnosticCatalogId,
			diagnosticCode: catalog.diagnosticCode,
			diagnosticName: catalog.diagnosticName,
			diagnosticType: catalog.diagnosticType,
			executionMode: catalog.executionMode,
			serviceCatalogId: catalog.serviceCatalogId,
			unitPrice,
			orderedById: parsed.actorStaffId,
			orderedByName: actorName,
			orderedAt: nowIso,
			externalLabName:
				catalog.executionMode === "OUTSOURCED" ? trimmedExternalLab : null,
			orderStatus: "ORDERED",
			clinicalIndication: requested.clinicalIndication?.trim() || null,
			summaryNotes: null,
			reviewedById: null,
			reviewedByName: null,
			reviewedAt: null,
			cancellationReason: null,
			results: [],
			attachments: [],
		});

		mockState.nextDiagnosticOrderId += 1;
		mockState.nextDiagnosticSequenceNumber += 1;
		createdOrders.push(created);
	}

	const existingOrders =
		mockState.diagnosticOrdersByEncounterId.get(encounter.encounterId) ?? [];

	return commitDiagnosticMutation({
		encounter,
		orders: [...createdOrders.reverse(), ...existingOrders],
		nowIso,
	});
}

export async function advanceDiagnosticOrderStatusInStore(
	rawInput: AdvanceDiagnosticOrderStatusInput,
): Promise<EncounterMutationResponse> {
	const parsed = advanceDiagnosticOrderStatusInputSchema.parse(rawInput);
	assertCanWriteSafetyRole(parsed.actorRole);
	const { encounter, orders, targetOrder } = requireDiagnosticOrderEncounter({
		encounterId: parsed.encounterId,
		diagnosticOrderId: parsed.diagnosticOrderId,
	});

	if (
		targetOrder.orderStatus === "REVIEWED" ||
		targetOrder.orderStatus === "CANCELLED"
	) {
		throw new Error("คำสั่งตรวจนี้รับรองผลหรือถูกยกเลิกไปแล้ว ไม่สามารถเปลี่ยนขั้นได้");
	}
	if (
		parsed.targetStatus === "SPECIMEN_COLLECTED" &&
		targetOrder.orderStatus !== "ORDERED"
	) {
		throw new Error("สามารถบันทึกเก็บตัวอย่างได้เฉพาะรายการที่อยู่ในสถานะสั่งตรวจแล้วเท่านั้น");
	}
	if (
		parsed.targetStatus === "IN_PROGRESS" &&
		targetOrder.orderStatus !== "ORDERED" &&
		targetOrder.orderStatus !== "SPECIMEN_COLLECTED"
	) {
		throw new Error("รายการนี้ผ่านขั้นตอนกำลังตรวจวิเคราะห์ไปแล้ว");
	}

	const nowIso = getBangkokNowIso();
	const updatedOrders = orders.map((order) =>
		order.diagnosticOrderId === parsed.diagnosticOrderId
			? diagnosticOrderItemSchema.parse({
					...order,
					orderStatus: parsed.targetStatus,
				})
			: order,
	);

	return commitDiagnosticMutation({
		encounter,
		orders: updatedOrders,
		nowIso,
	});
}

export async function saveDiagnosticOrderResultsInStore(
	rawInput: SaveDiagnosticOrderResultsInput,
): Promise<EncounterMutationResponse> {
	const parsed = saveDiagnosticOrderResultsInputSchema.parse(rawInput);
	assertCanWriteSafetyRole(parsed.actorRole);
	if (parsed.finalizeReview && !isSafetyConfirmRole(parsed.actorRole)) {
		throw new Error(
			"เฉพาะสัตวแพทย์หรือเจ้าของคลินิกเท่านั้นที่สามารถบันทึกและรับรองผลตรวจทันทีได้",
		);
	}

	const { encounter, board, orders, targetOrder } =
		requireDiagnosticOrderEncounter({
			encounterId: parsed.encounterId,
			diagnosticOrderId: parsed.diagnosticOrderId,
		});

	if (
		targetOrder.orderStatus === "REVIEWED" ||
		targetOrder.orderStatus === "CANCELLED"
	) {
		throw new Error("คำสั่งตรวจนี้รับรองผลหรือถูกยกเลิกไปแล้ว ไม่สามารถแก้ไขผลได้");
	}

	const actorName = resolveActorDisplayName(parsed.actorStaffId, board);
	const nowIso = getBangkokNowIso();
	const existingAttachmentMap = new Map(
		targetOrder.attachments.map((att) => [att.attachmentId, att]),
	);

	const nextResults = parsed.results.map((row) => {
		const id = mockState.nextDiagnosticResultId;
		mockState.nextDiagnosticResultId += 1;
		return {
			diagnosticResultId: id,
			diagnosticOrderId: targetOrder.diagnosticOrderId,
			parameterName: row.parameterName.trim(),
			resultValue: row.resultValue.trim(),
			numericValue: row.numericValue ?? null,
			unit: row.unit?.trim() || null,
			referenceRange: row.referenceRange?.trim() || null,
			abnormalFlag: row.abnormalFlag,
			interpretationNotes: row.interpretationNotes?.trim() || null,
			isCustomParameter: row.isCustomParameter,
			recordedByName: actorName,
			recordedAt: nowIso,
		};
	});

	const nextAttachments = parsed.attachments.map((att) => {
		const preserved =
			att.attachmentId != null
				? existingAttachmentMap.get(att.attachmentId)
				: undefined;
		if (preserved) {
			return preserved;
		}
		const id = mockState.nextDiagnosticAttachmentId;
		mockState.nextDiagnosticAttachmentId += 1;
		return {
			attachmentId: id,
			diagnosticOrderId: targetOrder.diagnosticOrderId,
			fileName: att.fileName.trim(),
			mimeType: att.mimeType,
			fileSizeBytes: att.fileSizeBytes,
			fileUrl: att.fileUrl,
			uploadedByName: actorName,
			uploadedAt: nowIso,
		};
	});

	const updatedOrder = diagnosticOrderItemSchema.parse({
		...targetOrder,
		orderStatus: parsed.finalizeReview ? "REVIEWED" : "RESULT_READY",
		summaryNotes:
			parsed.summaryNotes !== undefined
				? parsed.summaryNotes?.trim() || null
				: targetOrder.summaryNotes,
		reviewedById: parsed.finalizeReview ? parsed.actorStaffId : null,
		reviewedByName: parsed.finalizeReview ? actorName : null,
		reviewedAt: parsed.finalizeReview ? nowIso : null,
		results: nextResults,
		attachments: nextAttachments,
	});

	return commitDiagnosticMutation({
		encounter,
		orders: orders.map((order) =>
			order.diagnosticOrderId === parsed.diagnosticOrderId
				? updatedOrder
				: order,
		),
		nowIso,
	});
}

export async function reviewDiagnosticOrderInStore(
	rawInput: ReviewDiagnosticOrderInput,
): Promise<EncounterMutationResponse> {
	const parsed = reviewDiagnosticOrderInputSchema.parse(rawInput);
	if (!isSafetyConfirmRole(parsed.actorRole)) {
		throw new Error("เฉพาะสัตวแพทย์หรือเจ้าของคลินิกเท่านั้นที่สามารถรับรองผลตรวจวินิจฉัยได้");
	}

	const { encounter, board, orders, targetOrder } =
		requireDiagnosticOrderEncounter({
			encounterId: parsed.encounterId,
			diagnosticOrderId: parsed.diagnosticOrderId,
		});

	if (targetOrder.orderStatus === "REVIEWED") {
		throw new Error("คำสั่งตรวจนี้ได้รับการรับรองผลไปแล้ว");
	}
	if (targetOrder.orderStatus === "CANCELLED") {
		throw new Error("ไม่สามารถรับรองผลคำสั่งตรวจที่ถูกยกเลิกไปแล้วได้");
	}

	const nextSummaryNotes =
		parsed.reviewSummaryNotes !== undefined
			? parsed.reviewSummaryNotes?.trim() || null
			: targetOrder.summaryNotes;

	const hasAnyEvidence =
		targetOrder.results.length > 0 ||
		targetOrder.attachments.length > 0 ||
		Boolean(nextSummaryNotes?.trim());

	if (!hasAnyEvidence) {
		throw new Error("กรุณาบันทึกค่าผลตรวจ แนบไฟล์ หรือระบุคำอ่านสรุปผลก่อนกดรับรองผลตรวจ");
	}

	const actorName = resolveActorDisplayName(parsed.actorStaffId, board);
	const nowIso = getBangkokNowIso();

	const updatedOrder = diagnosticOrderItemSchema.parse({
		...targetOrder,
		orderStatus: "REVIEWED",
		summaryNotes: nextSummaryNotes,
		reviewedById: parsed.actorStaffId,
		reviewedByName: actorName,
		reviewedAt: nowIso,
	});

	return commitDiagnosticMutation({
		encounter,
		orders: orders.map((order) =>
			order.diagnosticOrderId === parsed.diagnosticOrderId
				? updatedOrder
				: order,
		),
		nowIso,
	});
}

export async function cancelDiagnosticOrderInStore(
	rawInput: CancelDiagnosticOrderInput,
): Promise<EncounterMutationResponse> {
	const parsed = cancelDiagnosticOrderInputSchema.parse(rawInput);
	assertCanManageDiagnosticOrderRole(parsed.actorRole);
	const { encounter } = requireEditableTab2Encounter({
		encounterId: parsed.encounterId,
	});

	const orders =
		mockState.diagnosticOrdersByEncounterId.get(encounter.encounterId) ?? [];
	const targetOrder = orders.find(
		(order) => order.diagnosticOrderId === parsed.diagnosticOrderId,
	);
	if (!targetOrder) {
		throw new Error("ไม่พบคำสั่งตรวจวินิจฉัยที่ต้องการยกเลิก");
	}
	if (
		targetOrder.orderStatus === "REVIEWED" ||
		targetOrder.orderStatus === "CANCELLED"
	) {
		throw new Error("ไม่สามารถยกเลิกคำสั่งตรวจที่รับรองผลหรือยกเลิกไปแล้วได้");
	}

	const nowIso = getBangkokNowIso();
	const updatedOrder = diagnosticOrderItemSchema.parse({
		...targetOrder,
		orderStatus: "CANCELLED",
		cancellationReason: parsed.cancellationReason,
	});

	return commitDiagnosticMutation({
		encounter,
		orders: orders.map((order) =>
			order.diagnosticOrderId === parsed.diagnosticOrderId
				? updatedOrder
				: order,
		),
		nowIso,
	});
}
