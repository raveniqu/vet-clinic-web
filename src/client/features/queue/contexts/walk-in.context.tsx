import type { ReactNode, RefObject } from "react";
import {
	createContext,
	useCallback,
	useContext,
	useMemo,
	useRef,
	useState,
} from "react";
import { useQueueBoardContext } from "#/client/features/queue/contexts/queue-board.context";
import { MOCK_QUEUE_VETS } from "#/client/features/queue/hooks/use-queue-data.mock";
import {
	computeEstimatedQueuePosition,
	formatQueueNumber,
	getPetStatusMeta,
} from "#/client/features/queue/models/queue.helpers";
import type {
	QueueEntryItem,
	QueueOwnerRecord,
	QueuePetRecord,
	QueuePriorityLevel,
	TodayAppointmentItem,
} from "#/client/features/queue/models/queue.model";
import type {
	WalkInCard2LockReason,
	WalkInClientModalMode,
	WalkInClientModalStep,
	WalkInDiscardTarget,
	WalkInQueueErrors,
	WalkInQueueValues,
	WalkInRegistrationErrors,
	WalkInRegistrationValues,
	WalkInSelectedPetSummary,
} from "#/client/features/queue/models/walk-in.model";
import {
	buildOwnerDraftFromRegistration,
	buildPetDraftFromRegistration,
	extractPrefillFromSearchQuery,
	INITIAL_WALK_IN_QUEUE_VALUES,
	INITIAL_WALK_IN_REGISTRATION_VALUES,
	validateWalkInClientModal,
	validateWalkInOwnerStep,
	validateWalkInPetStep,
} from "#/client/features/queue/models/walk-in.model";
import type {
	ThaiAddressFieldValues,
	UseThaiAddressFieldsReturn,
} from "#/client/shared/hooks/use-thai-address-fields";
import { useThaiAddressFields } from "#/client/shared/hooks/use-thai-address-fields";

export interface WalkInVetWorkloadOption {
	value: string;
	veterinarianId: number | null;
	label: string;
	specialty: string | null;
	activeInServiceCount: number;
	waitingCount: number;
}

const OWNER_VALIDATION_FIELDS: ReadonlyArray<keyof WalkInRegistrationValues> = [
	"firstName",
	"lastName",
	"phoneNumber",
	"taxId",
	"ownerDateOfBirth",
	"residentialAddressLine",
	"residentialSubdistrict",
	"residentialDistrict",
	"residentialProvince",
	"residentialPostalCode",
	"privacyPolicy",
];

interface WalkInContextValue {
	isOpen: boolean;
	searchQuery: string;
	setSearchQuery: (value: string) => void;
	selectedPetId: number | null;
	selectExistingPet: (petId: number) => void;
	clearSelectedPet: () => void;
	selectedPetSummary: WalkInSelectedPetSummary | null;
	selectedPetAppointment: TodayAppointmentItem | null;
	selectedPetActiveQueue: QueueEntryItem | null;
	selectedPetUnavailableLabel: string | null;
	overrideAppointmentGuard: boolean;
	unlockAppointmentWalkIn: () => void;
	card2LockReason: WalkInCard2LockReason;
	isCard2Unlocked: boolean;
	isClientModalOpen: boolean;
	clientModalMode: WalkInClientModalMode;
	clientModalStep: WalkInClientModalStep;
	targetExistingOwner: QueueOwnerRecord | null;
	isEmergencyFastTrack: boolean;
	setEmergencyFastTrack: (enabled: boolean) => void;
	openNewClientModal: () => void;
	openAddPetModal: (ownerId: number) => void;
	switchToDuplicateOwner: (ownerId: number) => void;
	goToClientModalStep: (step: WalkInClientModalStep) => void;
	goPrevClientModalStep: () => void;
	submitClientModal: () => void;
	requestCloseClientModal: () => void;
	regValues: WalkInRegistrationValues;
	regErrors: WalkInRegistrationErrors;
	updateRegField: <TKey extends keyof WalkInRegistrationValues>(
		field: TKey,
		value: WalkInRegistrationValues[TKey],
	) => void;
	patchRegFields: (patch: Partial<WalkInRegistrationValues>) => void;
	addressController: UseThaiAddressFieldsReturn;
	queueValues: WalkInQueueValues;
	queueErrors: WalkInQueueErrors;
	updateQueueField: <TKey extends keyof WalkInQueueValues>(
		field: TKey,
		value: WalkInQueueValues[TKey],
	) => void;
	setPriorityLevel: (priority: QueuePriorityLevel) => void;
	toggleVisitReasonPreset: (preset: string) => void;
	vetOptions: readonly WalkInVetWorkloadOption[];
	nextQueueNumber: string;
	predictedPositionText: string;
	canSubmitQueue: boolean;
	pendingDiscardTarget: WalkInDiscardTarget;
	cancelDiscardDialog: () => void;
	confirmDiscardChanges: () => void;
	requestCloseSheet: () => void;
	submitWalkInQueue: () => void;
	checkInTodayAppointment: (appointmentId: number) => void;
	openExistingQueue: (queueEntryId: number) => void;
	regFormContainerRef: RefObject<HTMLDivElement | null>;
	visitReasonRef: RefObject<HTMLTextAreaElement | null>;
}

const WalkInContext = createContext<WalkInContextValue | null>(null);

export function WalkInProvider({ children }: { children: ReactNode }) {
	const {
		owners,
		pets,
		queueEntries,
		todayAppointments,
		nextSequenceNumber,
		isWalkInSheetOpen,
		setIsWalkInSheetOpen,
		checkInAppointment,
		registerMockOwnerAndPet,
		registerMockPetForOwner,
		createWalkInQueue,
		openDetailSheet,
	} = useQueueBoardContext();

	const [prevIsOpen, setPrevIsOpen] = useState(isWalkInSheetOpen);
	const [searchQuery, setSearchQuery] = useState("");
	const [selectedPetId, setSelectedPetId] = useState<number | null>(null);
	const [overrideAppointmentGuard, setOverrideAppointmentGuard] =
		useState(false);

	const [isClientModalOpen, setIsClientModalOpen] = useState(false);
	const [clientModalMode, setClientModalMode] =
		useState<WalkInClientModalMode>("NEW_CLIENT");
	const [clientModalStep, setClientModalStep] =
		useState<WalkInClientModalStep>(1);
	const [targetExistingOwnerId, setTargetExistingOwnerId] = useState<
		number | null
	>(null);
	const [isEmergencyFastTrack, setIsEmergencyFastTrack] = useState(false);

	const [regValues, setRegValues] = useState<WalkInRegistrationValues>(
		INITIAL_WALK_IN_REGISTRATION_VALUES,
	);
	const [regErrors, setRegErrors] = useState<WalkInRegistrationErrors>({});
	const [queueValues, setQueueValues] = useState<WalkInQueueValues>(
		INITIAL_WALK_IN_QUEUE_VALUES,
	);
	const [queueErrors, setQueueErrors] = useState<WalkInQueueErrors>({});
	const [pendingDiscardTarget, setPendingDiscardTarget] =
		useState<WalkInDiscardTarget>(null);

	const regFormContainerRef = useRef<HTMLDivElement>(null);
	const visitReasonRef = useRef<HTMLTextAreaElement>(null);

	if (prevIsOpen !== isWalkInSheetOpen) {
		setPrevIsOpen(isWalkInSheetOpen);
		if (isWalkInSheetOpen) {
			setSearchQuery("");
			setSelectedPetId(null);
			setOverrideAppointmentGuard(false);
			setIsClientModalOpen(false);
			setClientModalMode("NEW_CLIENT");
			setClientModalStep(1);
			setTargetExistingOwnerId(null);
			setIsEmergencyFastTrack(false);
			setRegValues(INITIAL_WALK_IN_REGISTRATION_VALUES);
			setRegErrors({});
			setQueueValues(INITIAL_WALK_IN_QUEUE_VALUES);
			setQueueErrors({});
			setPendingDiscardTarget(null);
		}
	}

	const ownerLookup = useMemo(() => {
		const map = new Map<number, QueueOwnerRecord>();
		for (const owner of owners) {
			map.set(owner.ownerId, owner);
		}
		return map;
	}, [owners]);

	const petLookup = useMemo(() => {
		const map = new Map<number, QueuePetRecord>();
		for (const pet of pets) {
			map.set(pet.petId, pet);
		}
		return map;
	}, [pets]);

	const targetExistingOwner = useMemo(
		() =>
			targetExistingOwnerId !== null
				? (ownerLookup.get(targetExistingOwnerId) ?? null)
				: null,
		[ownerLookup, targetExistingOwnerId],
	);

	const updateRegField = useCallback(
		<TKey extends keyof WalkInRegistrationValues>(
			field: TKey,
			value: WalkInRegistrationValues[TKey],
		) => {
			setRegValues((prev) => ({ ...prev, [field]: value }));
			setRegErrors((prev) =>
				prev[field] ? { ...prev, [field]: undefined } : prev,
			);
		},
		[],
	);

	const patchRegFields = useCallback(
		(patch: Partial<WalkInRegistrationValues>) => {
			setRegValues((prev) => ({ ...prev, ...patch }));
			const patchKeys = Object.keys(patch) as Array<
				keyof WalkInRegistrationValues
			>;
			setRegErrors((prev) => {
				let changed = false;
				const next = { ...prev };
				for (const key of patchKeys) {
					if (next[key]) {
						delete next[key];
						changed = true;
					}
				}
				return changed ? next : prev;
			});
		},
		[],
	);

	const addressValues = useMemo<ThaiAddressFieldValues>(
		() => ({
			addressLine: regValues.residentialAddressLine,
			subdistrict: regValues.residentialSubdistrict,
			district: regValues.residentialDistrict,
			province: regValues.residentialProvince,
			postalCode: regValues.residentialPostalCode,
		}),
		[
			regValues.residentialAddressLine,
			regValues.residentialDistrict,
			regValues.residentialPostalCode,
			regValues.residentialProvince,
			regValues.residentialSubdistrict,
		],
	);

	const addressErrors = useMemo(
		() => ({
			addressLine: regErrors.residentialAddressLine,
			subdistrict: regErrors.residentialSubdistrict,
			district: regErrors.residentialDistrict,
			province: regErrors.residentialProvince,
			postalCode: regErrors.residentialPostalCode,
		}),
		[
			regErrors.residentialAddressLine,
			regErrors.residentialDistrict,
			regErrors.residentialPostalCode,
			regErrors.residentialProvince,
			regErrors.residentialSubdistrict,
		],
	);

	const handleAddressFieldChange = useCallback(
		<TKey extends keyof ThaiAddressFieldValues>(
			field: TKey,
			value: ThaiAddressFieldValues[TKey],
		) => {
			switch (field) {
				case "addressLine":
					updateRegField("residentialAddressLine", value);
					break;
				case "subdistrict":
					updateRegField("residentialSubdistrict", value);
					break;
				case "district":
					updateRegField("residentialDistrict", value);
					break;
				case "province":
					updateRegField("residentialProvince", value);
					break;
				case "postalCode":
					updateRegField("residentialPostalCode", value);
					break;
			}
		},
		[updateRegField],
	);

	const handleAddressFieldsPatch = useCallback(
		(patch: Partial<ThaiAddressFieldValues>) => {
			const mapped: Partial<WalkInRegistrationValues> = {};
			if (patch.addressLine !== undefined) {
				mapped.residentialAddressLine = patch.addressLine;
			}
			if (patch.subdistrict !== undefined) {
				mapped.residentialSubdistrict = patch.subdistrict;
			}
			if (patch.district !== undefined) {
				mapped.residentialDistrict = patch.district;
			}
			if (patch.province !== undefined) {
				mapped.residentialProvince = patch.province;
			}
			if (patch.postalCode !== undefined) {
				mapped.residentialPostalCode = patch.postalCode;
			}
			patchRegFields(mapped);
		},
		[patchRegFields],
	);

	const addressController = useThaiAddressFields({
		values: addressValues,
		errors: addressErrors,
		onChangeField: handleAddressFieldChange,
		onPatchFields: handleAddressFieldsPatch,
	});

	const updateQueueField = useCallback(
		<TKey extends keyof WalkInQueueValues>(
			field: TKey,
			value: WalkInQueueValues[TKey],
		) => {
			setQueueValues((prev) => ({ ...prev, [field]: value }));
			if (field === "visitReason") {
				setQueueErrors((prev) =>
					prev.visitReason ? { ...prev, visitReason: undefined } : prev,
				);
			}
		},
		[],
	);

	const setPriorityLevel = useCallback((priority: QueuePriorityLevel) => {
		setQueueValues((prev) => ({
			...prev,
			priorityLevel: priority,
			callImmediately: priority === "EMERGENCY" ? prev.callImmediately : false,
		}));
	}, []);

	const toggleVisitReasonPreset = useCallback((preset: string) => {
		setQueueValues((prev) => {
			const segments = prev.visitReason
				.split(/,\s*/)
				.map((item) => item.trim())
				.filter((item) => item.length > 0);
			const exists = segments.includes(preset);
			const nextSegments = exists
				? segments.filter((item) => item !== preset)
				: [...segments, preset];
			return {
				...prev,
				visitReason: nextSegments.join(", "),
			};
		});
		setQueueErrors((prev) =>
			prev.visitReason ? { ...prev, visitReason: undefined } : prev,
		);
	}, []);

	const selectedPetSummary = useMemo<WalkInSelectedPetSummary | null>(() => {
		if (selectedPetId === null) return null;
		const pet = petLookup.get(selectedPetId);
		if (!pet) return null;
		const owner = ownerLookup.get(pet.ownerId);
		if (!owner) return null;

		return {
			petId: pet.petId,
			petCode: pet.petCode,
			petName: pet.petName,
			speciesName: pet.speciesName,
			speciesGroup: pet.speciesGroup,
			breedName: pet.breedName,
			status: pet.status,
			ageLabel: pet.demographics.ageLabel,
			sex: pet.demographics.sex,
			reproductiveStatus: pet.demographics.reproductiveStatus,
			temperament: pet.demographics.temperament,
			clinicalSafety: pet.clinicalSafety,
			registrationCompleteness:
				pet.registrationCompleteness === "EMERGENCY_MINIMAL" ||
				owner.registrationCompleteness === "EMERGENCY_MINIMAL"
					? "EMERGENCY_MINIMAL"
					: "COMPLETE",
			ownerId: owner.ownerId,
			ownerCode: owner.ownerCode,
			ownerName: owner.displayName,
			ownerContact: owner.phoneNumber,
		};
	}, [ownerLookup, petLookup, selectedPetId]);

	const selectedPetAppointment = useMemo(() => {
		if (selectedPetId === null) return null;
		return (
			todayAppointments.find(
				(apt) =>
					apt.petId === selectedPetId &&
					(apt.bookingStatus === "PENDING_CONFIRMATION" ||
						apt.bookingStatus === "CONFIRMED"),
			) ?? null
		);
	}, [selectedPetId, todayAppointments]);

	const selectedPetActiveQueue = useMemo(() => {
		if (selectedPetId === null) return null;
		return (
			queueEntries.find(
				(item) =>
					item.petId === selectedPetId &&
					item.queueStatus !== "COMPLETED" &&
					item.queueStatus !== "CANCELLED",
			) ?? null
		);
	}, [queueEntries, selectedPetId]);

	const selectedPetUnavailableLabel = useMemo(() => {
		if (!selectedPetSummary) return null;
		const statusMeta = getPetStatusMeta(selectedPetSummary.status);
		return statusMeta.canQueue ? null : statusMeta.label;
	}, [selectedPetSummary]);

	const card2LockReason = useMemo<WalkInCard2LockReason>(() => {
		if (!selectedPetSummary) return "NO_PET";
		if (selectedPetUnavailableLabel) return "UNAVAILABLE";
		if (selectedPetActiveQueue) return "IN_QUEUE";
		if (selectedPetAppointment && !overrideAppointmentGuard) {
			return "HAS_APPOINTMENT";
		}
		return null;
	}, [
		overrideAppointmentGuard,
		selectedPetActiveQueue,
		selectedPetAppointment,
		selectedPetSummary,
		selectedPetUnavailableLabel,
	]);

	const isCard2Unlocked = card2LockReason === null;

	const focusFirstInvalidControl = useCallback(
		(container: HTMLElement | null) => {
			requestAnimationFrame(() => {
				if (!container) return;
				const firstInvalid = container.querySelector<HTMLElement>(
					'[aria-invalid="true"], [data-invalid="true"] input, [data-invalid="true"] textarea, [data-invalid="true"] button',
				);
				if (!firstInvalid) return;
				const reduceMotion = window.matchMedia(
					"(prefers-reduced-motion: reduce)",
				).matches;
				firstInvalid.focus({ preventScroll: true });
				firstInvalid.scrollIntoView({
					behavior: reduceMotion ? "auto" : "smooth",
					block: "center",
				});
			});
		},
		[],
	);

	const focusVisitReasonSoon = useCallback(() => {
		requestAnimationFrame(() => {
			visitReasonRef.current?.focus();
		});
	}, []);

	const selectExistingPet = useCallback((petId: number) => {
		setSelectedPetId(petId);
		setOverrideAppointmentGuard(false);
		setSearchQuery("");
		setQueueErrors((prev) =>
			prev.selectedPet ? { ...prev, selectedPet: undefined } : prev,
		);
	}, []);

	const clearSelectedPet = useCallback(() => {
		setSelectedPetId(null);
		setOverrideAppointmentGuard(false);
	}, []);

	const unlockAppointmentWalkIn = useCallback(() => {
		setOverrideAppointmentGuard(true);
		focusVisitReasonSoon();
	}, [focusVisitReasonSoon]);

	const resetClientModalDraft = useCallback(() => {
		setTargetExistingOwnerId(null);
		setIsEmergencyFastTrack(false);
		setClientModalStep(1);
		setRegValues(INITIAL_WALK_IN_REGISTRATION_VALUES);
		setRegErrors({});
	}, []);

	const openNewClientModal = useCallback(() => {
		const prefill = extractPrefillFromSearchQuery(searchQuery);
		setTargetExistingOwnerId(null);
		setClientModalMode("NEW_CLIENT");
		setClientModalStep(1);
		setIsEmergencyFastTrack(false);
		setRegValues({
			...INITIAL_WALK_IN_REGISTRATION_VALUES,
			...prefill,
		});
		setRegErrors({});
		setIsClientModalOpen(true);
	}, [searchQuery]);

	const openAddPetModal = useCallback(
		(ownerId: number) => {
			const prefill = extractPrefillFromSearchQuery(searchQuery);
			setTargetExistingOwnerId(ownerId);
			setClientModalMode("ADD_PET_FOR_OWNER");
			setClientModalStep(2);
			setIsEmergencyFastTrack(false);
			setRegValues({
				...INITIAL_WALK_IN_REGISTRATION_VALUES,
				...(prefill.petName ? { petName: prefill.petName } : {}),
			});
			setRegErrors({});
			setIsClientModalOpen(true);
		},
		[searchQuery],
	);

	const switchToDuplicateOwner = useCallback((ownerId: number) => {
		setTargetExistingOwnerId(ownerId);
		setClientModalMode("ADD_PET_FOR_OWNER");
		setClientModalStep(2);
		setIsEmergencyFastTrack(false);
		setRegErrors({});
	}, []);

	const setEmergencyFastTrack = useCallback((enabled: boolean) => {
		setIsEmergencyFastTrack(enabled);
		setRegErrors({});
		if (!enabled) {
			setClientModalStep(1);
		}
	}, []);

	const goToClientModalStep = useCallback(
		(step: WalkInClientModalStep) => {
			if (clientModalMode !== "NEW_CLIENT" || isEmergencyFastTrack) return;
			if (step === 1) {
				setClientModalStep(1);
				return;
			}
			const ownerErrors = validateWalkInOwnerStep(false, regValues);
			if (Object.keys(ownerErrors).length > 0) {
				setRegErrors(ownerErrors);
				focusFirstInvalidControl(regFormContainerRef.current);
				return;
			}
			setRegErrors({});
			setClientModalStep(2);
		},
		[
			clientModalMode,
			focusFirstInvalidControl,
			isEmergencyFastTrack,
			regValues,
		],
	);

	const goPrevClientModalStep = useCallback(() => {
		setClientModalStep(1);
	}, []);

	const submitClientModal = useCallback(() => {
		if (
			clientModalMode === "NEW_CLIENT" &&
			!isEmergencyFastTrack &&
			clientModalStep === 1
		) {
			goToClientModalStep(2);
			return;
		}

		if (clientModalMode === "ADD_PET_FOR_OWNER") {
			if (targetExistingOwnerId === null) return;
			const petErrors = validateWalkInPetStep(false, regValues);
			if (Object.keys(petErrors).length > 0) {
				setRegErrors(petErrors);
				focusFirstInvalidControl(regFormContainerRef.current);
				return;
			}
			const petDraft = buildPetDraftFromRegistration(regValues, false);
			const created = registerMockPetForOwner(targetExistingOwnerId, petDraft);
			if (!created) return;

			setSelectedPetId(created.pet.petId);
			setOverrideAppointmentGuard(false);
			setSearchQuery("");
			setIsClientModalOpen(false);
			resetClientModalDraft();
			focusVisitReasonSoon();
			return;
		}

		const modalErrors = validateWalkInClientModal(
			"NEW_CLIENT",
			isEmergencyFastTrack,
			regValues,
		);
		if (Object.keys(modalErrors).length > 0) {
			setRegErrors(modalErrors);
			const hasOwnerError = OWNER_VALIDATION_FIELDS.some((field) =>
				Boolean(modalErrors[field]),
			);
			if (!isEmergencyFastTrack && hasOwnerError) {
				setClientModalStep(1);
			}
			focusFirstInvalidControl(regFormContainerRef.current);
			return;
		}

		const ownerDraft = buildOwnerDraftFromRegistration(
			regValues,
			isEmergencyFastTrack,
		);
		const petDraft = buildPetDraftFromRegistration(
			regValues,
			isEmergencyFastTrack,
		);
		const created = registerMockOwnerAndPet(ownerDraft, petDraft);

		setSelectedPetId(created.pet.petId);
		setOverrideAppointmentGuard(false);
		setSearchQuery("");
		if (isEmergencyFastTrack) {
			setPriorityLevel("EMERGENCY");
		}
		setIsClientModalOpen(false);
		resetClientModalDraft();
		focusVisitReasonSoon();
	}, [
		clientModalMode,
		clientModalStep,
		focusFirstInvalidControl,
		focusVisitReasonSoon,
		goToClientModalStep,
		isEmergencyFastTrack,
		regValues,
		registerMockOwnerAndPet,
		registerMockPetForOwner,
		resetClientModalDraft,
		setPriorityLevel,
		targetExistingOwnerId,
	]);

	const hasUnsavedRegistrationData = useMemo(() => {
		if (!isClientModalOpen) return false;
		return (
			regValues.firstName.trim().length > 0 ||
			regValues.lastName.trim().length > 0 ||
			regValues.phoneNumber.trim().length > 0 ||
			regValues.taxId.trim().length > 0 ||
			regValues.residentialAddressLine.trim().length > 0 ||
			regValues.petName.trim().length > 0 ||
			regValues.initialWeightKg.trim().length > 0 ||
			regValues.initialAllergies.trim().length > 0 ||
			regValues.initialConditions.trim().length > 0
		);
	}, [isClientModalOpen, regValues]);

	const isSheetDirty = useMemo(
		() =>
			selectedPetId !== null ||
			queueValues.visitReason.trim().length > 0 ||
			queueValues.notes.trim().length > 0,
		[queueValues.notes, queueValues.visitReason, selectedPetId],
	);

	const requestCloseClientModal = useCallback(() => {
		if (hasUnsavedRegistrationData) {
			setPendingDiscardTarget("CLOSE_CLIENT_MODAL");
			return;
		}
		setIsClientModalOpen(false);
		resetClientModalDraft();
	}, [hasUnsavedRegistrationData, resetClientModalDraft]);

	const requestCloseSheet = useCallback(() => {
		if (isClientModalOpen) {
			requestCloseClientModal();
			return;
		}
		if (isSheetDirty) {
			setPendingDiscardTarget("CLOSE_SHEET");
			return;
		}
		setIsWalkInSheetOpen(false);
	}, [
		isClientModalOpen,
		isSheetDirty,
		requestCloseClientModal,
		setIsWalkInSheetOpen,
	]);

	const cancelDiscardDialog = useCallback(() => {
		setPendingDiscardTarget(null);
	}, []);

	const confirmDiscardChanges = useCallback(() => {
		const target = pendingDiscardTarget;
		setPendingDiscardTarget(null);
		if (target === "CLOSE_CLIENT_MODAL") {
			setIsClientModalOpen(false);
			resetClientModalDraft();
			return;
		}
		if (target === "CLOSE_SHEET") {
			setIsWalkInSheetOpen(false);
		}
	}, [pendingDiscardTarget, resetClientModalDraft, setIsWalkInSheetOpen]);

	const canSubmitQueue = useMemo(
		() => isCard2Unlocked && queueValues.visitReason.trim().length > 0,
		[isCard2Unlocked, queueValues.visitReason],
	);

	const submitWalkInQueue = useCallback(() => {
		if (!isCard2Unlocked || selectedPetId === null) {
			return;
		}
		if (queueValues.visitReason.trim().length === 0) {
			setQueueErrors((prev) => ({
				...prev,
				visitReason: "กรุณาระบุอาการเบื้องต้นหรือบริการที่ต้องการรับ",
			}));
			visitReasonRef.current?.focus();
			return;
		}

		const vetId =
			queueValues.veterinarianId === "UNASSIGNED"
				? null
				: Number(queueValues.veterinarianId);

		const created = createWalkInQueue({
			kind: "EXISTING_PET",
			petId: selectedPetId,
			priorityLevel: queueValues.priorityLevel,
			callImmediately: queueValues.callImmediately,
			visitReason: queueValues.visitReason,
			veterinarianId: vetId,
			notes: queueValues.notes,
		});

		if (created) {
			setIsWalkInSheetOpen(false);
		}
	}, [
		createWalkInQueue,
		isCard2Unlocked,
		queueValues.callImmediately,
		queueValues.notes,
		queueValues.priorityLevel,
		queueValues.veterinarianId,
		queueValues.visitReason,
		selectedPetId,
		setIsWalkInSheetOpen,
	]);

	const checkInTodayAppointment = useCallback(
		(appointmentId: number) => {
			checkInAppointment(appointmentId);
			setIsWalkInSheetOpen(false);
		},
		[checkInAppointment, setIsWalkInSheetOpen],
	);

	const openExistingQueue = useCallback(
		(queueEntryId: number) => {
			setIsWalkInSheetOpen(false);
			openDetailSheet(queueEntryId);
		},
		[openDetailSheet, setIsWalkInSheetOpen],
	);

	const vetOptions = useMemo<readonly WalkInVetWorkloadOption[]>(() => {
		const countsByVet = new Map<
			number,
			{ inService: number; waiting: number }
		>();
		for (const vet of MOCK_QUEUE_VETS) {
			countsByVet.set(vet.veterinarianId, { inService: 0, waiting: 0 });
		}
		for (const item of queueEntries) {
			if (item.veterinarianId === null) continue;
			const bucket = countsByVet.get(item.veterinarianId);
			if (!bucket) continue;
			if (item.queueStatus === "IN_SERVICE") {
				bucket.inService += 1;
			} else if (
				item.queueStatus === "WAITING" ||
				item.queueStatus === "CALLED"
			) {
				bucket.waiting += 1;
			}
		}

		return [
			{
				value: "UNASSIGNED",
				veterinarianId: null,
				label: "ยังไม่ระบุหมอ (จัดสรรหน้างาน)",
				specialty: null,
				activeInServiceCount: 0,
				waitingCount: 0,
			},
			...MOCK_QUEUE_VETS.map((vet) => {
				const counts = countsByVet.get(vet.veterinarianId) ?? {
					inService: 0,
					waiting: 0,
				};
				return {
					value: String(vet.veterinarianId),
					veterinarianId: vet.veterinarianId,
					label: `${vet.shortName} (${vet.specialty}) · ตรวจ ${counts.inService} · รอ ${counts.waiting}`,
					specialty: vet.specialty,
					activeInServiceCount: counts.inService,
					waitingCount: counts.waiting,
				};
			}),
		];
	}, [queueEntries]);

	const nextQueueNumber = useMemo(
		() => formatQueueNumber(nextSequenceNumber),
		[nextSequenceNumber],
	);

	const predictedPositionText = useMemo(() => {
		if (!isCard2Unlocked) {
			return `รอระบุสัตว์เลี้ยงในข้อ 1 เพื่อเตรียมออกคิว ${nextQueueNumber}`;
		}
		if (
			queueValues.priorityLevel === "EMERGENCY" &&
			queueValues.callImmediately
		) {
			return `ออกบัตรคิว ${nextQueueNumber} และเรียกเข้าห้องตรวจทันที`;
		}
		const { waitingRank, totalWaitingAfterAdd } = computeEstimatedQueuePosition(
			queueEntries,
			queueValues.priorityLevel,
		);
		return `จะออกเป็นคิว ${nextQueueNumber} · ลำดับที่ ${waitingRank} จาก ${totalWaitingAfterAdd} คิวรอเรียก`;
	}, [
		isCard2Unlocked,
		nextQueueNumber,
		queueEntries,
		queueValues.callImmediately,
		queueValues.priorityLevel,
	]);

	const value = useMemo<WalkInContextValue>(
		() => ({
			isOpen: isWalkInSheetOpen,
			searchQuery,
			setSearchQuery,
			selectedPetId,
			selectExistingPet,
			clearSelectedPet,
			selectedPetSummary,
			selectedPetAppointment,
			selectedPetActiveQueue,
			selectedPetUnavailableLabel,
			overrideAppointmentGuard,
			unlockAppointmentWalkIn,
			card2LockReason,
			isCard2Unlocked,
			isClientModalOpen,
			clientModalMode,
			clientModalStep,
			targetExistingOwner,
			isEmergencyFastTrack,
			setEmergencyFastTrack,
			openNewClientModal,
			openAddPetModal,
			switchToDuplicateOwner,
			goToClientModalStep,
			goPrevClientModalStep,
			submitClientModal,
			requestCloseClientModal,
			regValues,
			regErrors,
			updateRegField,
			patchRegFields,
			addressController,
			queueValues,
			queueErrors,
			updateQueueField,
			setPriorityLevel,
			toggleVisitReasonPreset,
			vetOptions,
			nextQueueNumber,
			predictedPositionText,
			canSubmitQueue,
			pendingDiscardTarget,
			cancelDiscardDialog,
			confirmDiscardChanges,
			requestCloseSheet,
			submitWalkInQueue,
			checkInTodayAppointment,
			openExistingQueue,
			regFormContainerRef,
			visitReasonRef,
		}),
		[
			addressController,
			canSubmitQueue,
			cancelDiscardDialog,
			card2LockReason,
			checkInTodayAppointment,
			clearSelectedPet,
			clientModalMode,
			clientModalStep,
			confirmDiscardChanges,
			goPrevClientModalStep,
			goToClientModalStep,
			isCard2Unlocked,
			isClientModalOpen,
			isEmergencyFastTrack,
			isWalkInSheetOpen,
			nextQueueNumber,
			openAddPetModal,
			openExistingQueue,
			openNewClientModal,
			overrideAppointmentGuard,
			patchRegFields,
			pendingDiscardTarget,
			predictedPositionText,
			queueErrors,
			queueValues,
			regErrors,
			regValues,
			requestCloseClientModal,
			requestCloseSheet,
			searchQuery,
			selectExistingPet,
			selectedPetActiveQueue,
			selectedPetAppointment,
			selectedPetId,
			selectedPetSummary,
			selectedPetUnavailableLabel,
			setEmergencyFastTrack,
			setPriorityLevel,
			submitClientModal,
			submitWalkInQueue,
			switchToDuplicateOwner,
			targetExistingOwner,
			toggleVisitReasonPreset,
			unlockAppointmentWalkIn,
			updateQueueField,
			updateRegField,
			vetOptions,
		],
	);

	return (
		<WalkInContext.Provider value={value}>{children}</WalkInContext.Provider>
	);
}

export function useWalkInContext(): WalkInContextValue {
	const context = useContext(WalkInContext);
	if (!context) {
		throw new Error("useWalkInContext must be used inside <WalkInProvider>");
	}
	return context;
}
