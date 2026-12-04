import type { FormEvent } from "react";
import { useCallback, useMemo, useRef, useState } from "react";
import { useQueueBoardContext } from "#/client/features/queue/contexts/queue-board.context";
import {
	MOCK_QUEUE_PET_CHOICES,
	MOCK_QUEUE_VETS,
	MOCK_VISIT_REASON_PRESETS,
} from "#/client/features/queue/hooks/use-queue-data.mock";
import {
	formatThaiShortTime,
	getQueueStatusLabel,
	getSpeciesDefaultLabel,
} from "#/client/features/queue/models/queue.helpers";
import type {
	MockQueuePetChoice,
	PetSpeciesGroup,
	QueuePriorityLevel,
	WalkInFormInput,
} from "#/client/features/queue/models/queue.model";

interface WalkInFormErrors {
	selectedPet?: string;
	quickPetName?: string;
	quickOwnerName?: string;
	visitReason?: string;
}

export type WalkInPetAvailability =
	| "AVAILABLE"
	| "HAS_APPOINTMENT"
	| "IN_QUEUE";

export interface WalkInPetChoiceView extends MockQueuePetChoice {
	availability: WalkInPetAvailability;
	availabilityBadgeLabel: string | null;
	availabilityHint: string | null;
	isDisabled: boolean;
}

const AVAILABILITY_SORT_ORDER: Record<WalkInPetAvailability, number> = {
	AVAILABLE: 0,
	HAS_APPOINTMENT: 1,
	IN_QUEUE: 2,
};

const SPECIES_GROUP_OPTIONS: readonly {
	value: PetSpeciesGroup;
	label: string;
}[] = [
	{ value: "CANINE", label: "สุนัข" },
	{ value: "FELINE", label: "แมว" },
	{ value: "RABBIT", label: "กระต่าย" },
	{ value: "AVIAN", label: "นก" },
	{ value: "TURTLE", label: "เต่า" },
	{ value: "HAMSTER", label: "แฮมสเตอร์" },
	{ value: "EXOTIC", label: "สัตว์พิเศษอื่น ๆ" },
];

export function useWalkInSheet() {
	const {
		isWalkInSheetOpen,
		setIsWalkInSheetOpen,
		queueEntries,
		todayAppointments,
		createWalkInQueue,
	} = useQueueBoardContext();

	const petChoicesWithStatus = useMemo<readonly WalkInPetChoiceView[]>(() => {
		const mapped = MOCK_QUEUE_PET_CHOICES.map((pet) => {
			const activeQueue = queueEntries.find(
				(entry) =>
					entry.petId === pet.petId &&
					entry.queueStatus !== "COMPLETED" &&
					entry.queueStatus !== "CANCELLED",
			);
			if (activeQueue) {
				return {
					...pet,
					availability: "IN_QUEUE" as const,
					availabilityBadgeLabel: `อยู่ในคิว ${activeQueue.queueNumber}`,
					availabilityHint: getQueueStatusLabel(activeQueue.queueStatus),
					isDisabled: true,
				};
			}

			const pendingAppointment = todayAppointments.find(
				(apt) =>
					apt.petId === pet.petId &&
					(apt.bookingStatus === "PENDING_CONFIRMATION" ||
						apt.bookingStatus === "CONFIRMED"),
			);
			if (pendingAppointment) {
				return {
					...pet,
					availability: "HAS_APPOINTMENT" as const,
					availabilityBadgeLabel: `มีนัด ${formatThaiShortTime(pendingAppointment.scheduledStartAt)} น.`,
					availabilityHint: pendingAppointment.appointmentNumber,
					isDisabled: false,
				};
			}

			return {
				...pet,
				availability: "AVAILABLE" as const,
				availabilityBadgeLabel: null,
				availabilityHint: null,
				isDisabled: false,
			};
		});

		return [...mapped].sort(
			(a, b) =>
				AVAILABILITY_SORT_ORDER[a.availability] -
				AVAILABILITY_SORT_ORDER[b.availability],
		);
	}, [queueEntries, todayAppointments]);

	const defaultAvailablePetId = useMemo(
		() => petChoicesWithStatus.find((pet) => !pet.isDisabled)?.petId ?? null,
		[petChoicesWithStatus],
	);

	const [prevIsOpen, setPrevIsOpen] = useState(isWalkInSheetOpen);
	const [mode, setMode] = useState<WalkInFormInput["mode"]>("EXISTING_PET");
	const [petSearchQuery, setPetSearchQuery] = useState("");
	const [selectedPetId, setSelectedPetId] = useState<number | null>(
		defaultAvailablePetId,
	);
	const [quickPetName, setQuickPetName] = useState("");
	const [quickSpeciesGroup, setQuickSpeciesGroup] =
		useState<PetSpeciesGroup>("CANINE");
	const [quickBreedName, setQuickBreedName] = useState("");
	const [quickOwnerName, setQuickOwnerName] = useState("");
	const [quickOwnerContact, setQuickOwnerContact] = useState("");
	const [priorityLevel, setPriorityLevel] =
		useState<QueuePriorityLevel>("NORMAL");
	const [visitReason, setVisitReason] = useState("");
	const [veterinarianId, setVeterinarianId] = useState<string>("UNASSIGNED");
	const [notes, setNotes] = useState("");
	const [errors, setErrors] = useState<WalkInFormErrors>({});

	const petSearchInputRef = useRef<HTMLInputElement>(null);
	const quickPetNameRef = useRef<HTMLInputElement>(null);
	const quickOwnerNameRef = useRef<HTMLInputElement>(null);
	const visitReasonRef = useRef<HTMLTextAreaElement>(null);

	if (prevIsOpen !== isWalkInSheetOpen) {
		setPrevIsOpen(isWalkInSheetOpen);
		if (isWalkInSheetOpen) {
			setMode("EXISTING_PET");
			setPetSearchQuery("");
			setSelectedPetId(defaultAvailablePetId);
			setQuickPetName("");
			setQuickSpeciesGroup("CANINE");
			setQuickBreedName("");
			setQuickOwnerName("");
			setQuickOwnerContact("");
			setPriorityLevel("NORMAL");
			setVisitReason("");
			setVeterinarianId("UNASSIGNED");
			setNotes("");
			setErrors({});
		}
	}

	const filteredPetChoices = useMemo(() => {
		const normalized = petSearchQuery.trim().toLowerCase();
		if (!normalized) return petChoicesWithStatus;
		return petChoicesWithStatus.filter((pet) => {
			const haystack = [
				pet.petName,
				pet.petCode,
				pet.speciesName,
				pet.breedName,
				pet.ownerName,
				pet.ownerContact,
			]
				.join(" ")
				.toLowerCase();
			return haystack.includes(normalized);
		});
	}, [petChoicesWithStatus, petSearchQuery]);

	const selectedPet = useMemo(
		() =>
			petChoicesWithStatus.find((pet) => pet.petId === selectedPetId) ?? null,
		[petChoicesWithStatus, selectedPetId],
	);

	const vetSelectItems = useMemo(
		() => [
			{ value: "UNASSIGNED", label: "ยังไม่ระบุหมอ (จัดสรรหน้างาน)" },
			...MOCK_QUEUE_VETS.map((vet) => ({
				value: String(vet.veterinarianId),
				label: `${vet.fullName} (${vet.specialty})`,
			})),
		],
		[],
	);

	const speciesSelectItems = useMemo(
		() => SPECIES_GROUP_OPTIONS.map((item) => ({ ...item })),
		[],
	);

	const handleModeChange = useCallback((nextMode: string) => {
		if (nextMode === "EXISTING_PET" || nextMode === "QUICK_NEW") {
			setMode(nextMode);
			setErrors({});
		}
	}, []);

	const handlePriorityChange = useCallback((values: string[]) => {
		const next = values[0];
		if (next === "NORMAL" || next === "URGENT" || next === "EMERGENCY") {
			setPriorityLevel(next);
		}
	}, []);

	const applyVisitReasonPreset = useCallback((preset: string) => {
		setVisitReason(preset);
		setErrors((prev) => ({ ...prev, visitReason: undefined }));
	}, []);

	const handleSubmit = useCallback(
		(event: FormEvent<HTMLFormElement>) => {
			event.preventDefault();
			const nextErrors: WalkInFormErrors = {};

			if (mode === "EXISTING_PET") {
				if (selectedPetId === null) {
					nextErrors.selectedPet = "กรุณาเลือกสัตว์เลี้ยงที่จะส่งเข้าคิว";
				} else if (selectedPet?.isDisabled) {
					nextErrors.selectedPet =
						"สัตว์เลี้ยงตัวนี้มีคิวค้างอยู่ในระบบแล้ว กรุณาเลือกสัตว์เลี้ยงอื่น";
				}
			}
			if (mode === "QUICK_NEW") {
				if (quickPetName.trim().length === 0) {
					nextErrors.quickPetName = "กรุณาระบุชื่อสัตว์เลี้ยง";
				}
				if (quickOwnerName.trim().length === 0) {
					nextErrors.quickOwnerName = "กรุณาระบุชื่อเจ้าของสัตว์";
				}
			}
			if (visitReason.trim().length === 0) {
				nextErrors.visitReason = "กรุณาระบุอาการเบื้องต้นหรือบริการที่ต้องการรับ";
			}

			if (Object.keys(nextErrors).length > 0) {
				setErrors(nextErrors);
				if (nextErrors.selectedPet) {
					petSearchInputRef.current?.focus();
				} else if (nextErrors.quickPetName) {
					quickPetNameRef.current?.focus();
				} else if (nextErrors.quickOwnerName) {
					quickOwnerNameRef.current?.focus();
				} else if (nextErrors.visitReason) {
					visitReasonRef.current?.focus();
				}
				return;
			}

			const created = createWalkInQueue({
				mode,
				selectedPetId,
				quickPetName,
				quickSpeciesGroup,
				quickSpeciesName: getSpeciesDefaultLabel(quickSpeciesGroup),
				quickBreedName,
				quickOwnerName,
				quickOwnerContact,
				priorityLevel,
				visitReason,
				veterinarianId:
					veterinarianId === "UNASSIGNED" ? null : Number(veterinarianId),
				notes,
			});

			if (created) {
				setIsWalkInSheetOpen(false);
			}
		},
		[
			createWalkInQueue,
			mode,
			notes,
			priorityLevel,
			quickBreedName,
			quickOwnerContact,
			quickOwnerName,
			quickPetName,
			quickSpeciesGroup,
			selectedPet?.isDisabled,
			selectedPetId,
			setIsWalkInSheetOpen,
			veterinarianId,
			visitReason,
		],
	);

	return {
		isOpen: isWalkInSheetOpen,
		setIsOpen: setIsWalkInSheetOpen,
		mode,
		handleModeChange,
		petSearchInputRef,
		petSearchQuery,
		setPetSearchQuery,
		filteredPetChoices,
		selectedPetId,
		selectedPet,
		setSelectedPetId,
		quickPetNameRef,
		quickPetName,
		setQuickPetName,
		quickSpeciesGroup,
		setQuickSpeciesGroup,
		speciesSelectItems,
		quickBreedName,
		setQuickBreedName,
		quickOwnerNameRef,
		quickOwnerName,
		setQuickOwnerName,
		quickOwnerContact,
		setQuickOwnerContact,
		priorityLevel,
		handlePriorityChange,
		visitReasonRef,
		visitReason,
		setVisitReason,
		visitReasonPresets: MOCK_VISIT_REASON_PRESETS,
		applyVisitReasonPreset,
		veterinarianId,
		setVeterinarianId,
		vetSelectItems,
		notes,
		setNotes,
		errors,
		clearFieldError: (field: keyof WalkInFormErrors) =>
			setErrors((prev) => ({ ...prev, [field]: undefined })),
		handleSubmit,
	};
}
