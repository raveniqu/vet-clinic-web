import type { FormEvent } from "react";
import { useCallback, useMemo, useRef, useState } from "react";
import { useQueueBoardContext } from "#/client/features/queue/contexts/queue-board.context";
import {
	MOCK_QUEUE_PET_CHOICES,
	MOCK_QUEUE_VETS,
	MOCK_VISIT_REASON_PRESETS,
} from "#/client/features/queue/hooks/use-queue-data.mock";
import { getSpeciesDefaultLabel } from "#/client/features/queue/models/queue.helpers";
import type {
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
	const { isWalkInSheetOpen, setIsWalkInSheetOpen, createWalkInQueue } =
		useQueueBoardContext();

	const [prevIsOpen, setPrevIsOpen] = useState(isWalkInSheetOpen);
	const [mode, setMode] = useState<WalkInFormInput["mode"]>("EXISTING_PET");
	const [petSearchQuery, setPetSearchQuery] = useState("");
	const [selectedPetId, setSelectedPetId] = useState<number | null>(
		MOCK_QUEUE_PET_CHOICES[0]?.petId ?? null,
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
			setSelectedPetId(MOCK_QUEUE_PET_CHOICES[0]?.petId ?? null);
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
		if (!normalized) return MOCK_QUEUE_PET_CHOICES;
		return MOCK_QUEUE_PET_CHOICES.filter((pet) => {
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
	}, [petSearchQuery]);

	const selectedPet = useMemo(
		() =>
			MOCK_QUEUE_PET_CHOICES.find((pet) => pet.petId === selectedPetId) ?? null,
		[selectedPetId],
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

			if (mode === "EXISTING_PET" && selectedPetId === null) {
				nextErrors.selectedPet = "กรุณาเลือกสัตว์เลี้ยงที่จะส่งเข้าคิว";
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

			createWalkInQueue({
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

			setIsWalkInSheetOpen(false);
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
