import type { ChangeEvent, SubmitEvent } from "react";
import { useCallback, useMemo, useState } from "react";
import { useQueueBoardContext } from "#/client/features/appointments-old/contexts/queue-board.context";
import { useWalkInContext } from "#/client/features/appointments-old/contexts/walk-in.context";
import {
	WALK_IN_ACQUISITION_OPTIONS,
	WALK_IN_BREED_PRESETS_BY_SPECIES,
	WALK_IN_GENDER_OPTIONS,
	WALK_IN_INDIVIDUAL_PREFIX_OPTIONS,
	WALK_IN_JURISTIC_PREFIX_OPTIONS,
	WALK_IN_SPECIES_OPTIONS,
} from "#/client/features/appointments-old/models/walk-in.model";
import {
	formatPhoneNumber,
	formatTaxId,
	formatThaiShortDate,
} from "#/client/shared/helpers/formatters";
import { getTodayBangkokIsoDate } from "#/shared/helpers/bangkok-date.helper";
import type {
	AcquisitionChannelDto,
	OwnerGenderDto,
	OwnerPrefixDto,
	OwnerTypeDto,
} from "#/shared/schemas/owners/owner-enums.schema";
import type {
	PetReproductiveStatus,
	PetSex,
	PetSpeciesGroup,
	PetTemperament,
} from "../models/queue.model";

function parseLocalCalendarDate(isoDate: string): Date | undefined {
	const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
	if (!match) return undefined;
	const year = Number(match[1]);
	const month = Number(match[2]);
	const day = Number(match[3]);
	const parsed = new Date(year, month - 1, day);
	return Number.isNaN(parsed.getTime()) ? undefined : parsed;
}

function toIsoCalendarDate(date: Date): string {
	const pad = (n: number) => String(n).padStart(2, "0");
	return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function useWalkInClientModal() {
	const { owners } = useQueueBoardContext();
	const {
		isClientModalOpen,
		clientModalMode,
		clientModalStep,
		isEmergencyFastTrack,
		setEmergencyFastTrack,
		targetExistingOwner,
		regValues,
		regErrors,
		updateRegField,
		patchRegFields,
		addressController,
		regFormContainerRef,
		goToClientModalStep,
		goPrevClientModalStep,
		submitClientModal,
		requestCloseClientModal,
		switchToDuplicateOwner,
	} = useWalkInContext();

	const [isOwnerCalendarOpen, setIsOwnerCalendarOpen] = useState(false);
	const [isPetCalendarOpen, setIsPetCalendarOpen] = useState(false);

	const isAddingPetToExistingOwner = clientModalMode === "ADD_PET_FOR_OWNER";
	const isJuristicOwner = regValues.ownerType === "JURISTIC";
	const showEmergencyToggle = !isAddingPetToExistingOwner;
	const showStepper = !isAddingPetToExistingOwner && !isEmergencyFastTrack;
	const showOwnerSection =
		isAddingPetToExistingOwner || isEmergencyFastTrack || clientModalStep === 1;
	const showPetSection =
		isAddingPetToExistingOwner || isEmergencyFastTrack || clientModalStep === 2;
	const showPrevStepButton =
		!isAddingPetToExistingOwner &&
		!isEmergencyFastTrack &&
		clientModalStep === 2;

	const modalTitle = isAddingPetToExistingOwner
		? "เพิ่มสัตว์เลี้ยงตัวใหม่ให้เจ้าของเดิม"
		: "ลงทะเบียนลูกค้าใหม่และสัตว์เลี้ยง";

	const modalDescription = isAddingPetToExistingOwner
		? "เพิ่มข้อมูลสัตว์เลี้ยงใหม่ภายใต้บัญชีเจ้าของเดิม แล้วเลือกใช้งานในใบรับคิวทันที"
		: isEmergencyFastTrack
			? "โหมดทางลัดฉุกเฉินวิกฤต: กรอกเฉพาะข้อมูลจำเป็น 4 ช่อง เพื่อส่งตรวจและออกคิวทันที"
			: "กรอกข้อมูลเจ้าของและสัตว์เลี้ยงตามมาตรฐานเวชระเบียน (บันทึกแล้วจะเลือกเข้าฟอร์มรับคิวให้อัตโนมัติ)";

	const primaryActionLabel =
		!isAddingPetToExistingOwner &&
		!isEmergencyFastTrack &&
		clientModalStep === 1
			? "ถัดไป: ข้อมูลสัตว์เลี้ยง"
			: isEmergencyFastTrack
				? "บันทึกฉุกเฉินและเปิดคิวฉุกเฉิน"
				: "บันทึกและใช้สัตว์ตัวนี้";

	const handleModalOpenChange = useCallback(
		(nextOpen: boolean) => {
			if (!nextOpen) {
				requestCloseClientModal();
			}
		},
		[requestCloseClientModal],
	);

	const handleFormSubmit = useCallback(
		(event: SubmitEvent<HTMLFormElement>) => {
			event.preventDefault();
			submitClientModal();
		},
		[submitClientModal],
	);

	const prefixOptions = isJuristicOwner
		? WALK_IN_JURISTIC_PREFIX_OPTIONS
		: WALK_IN_INDIVIDUAL_PREFIX_OPTIONS;

	const breedPresets = useMemo(
		() => WALK_IN_BREED_PRESETS_BY_SPECIES[regValues.speciesGroup] ?? [],
		[regValues.speciesGroup],
	);

	const cleanPhoneDigits = regValues.phoneNumber.replace(/\D/g, "");
	const cleanTaxDigits = regValues.taxId.replace(/\D/g, "");

	const duplicatePhoneOwner = useMemo(() => {
		if (isAddingPetToExistingOwner || cleanPhoneDigits.length < 9) {
			return null;
		}
		return (
			owners.find((owner) => owner.phoneNumber === cleanPhoneDigits) ?? null
		);
	}, [cleanPhoneDigits, isAddingPetToExistingOwner, owners]);

	const duplicateTaxIdOwner = useMemo(() => {
		if (
			isAddingPetToExistingOwner ||
			isEmergencyFastTrack ||
			cleanTaxDigits.length !== 13
		) {
			return null;
		}
		return owners.find((owner) => owner.taxId === cleanTaxDigits) ?? null;
	}, [
		cleanTaxDigits,
		isAddingPetToExistingOwner,
		isEmergencyFastTrack,
		owners,
	]);

	const bangkokToday = useMemo(
		() => parseLocalCalendarDate(getTodayBangkokIsoDate()) ?? new Date(),
		[],
	);
	const ownerCalendarStart = useMemo(() => new Date(1940, 0), []);
	const petCalendarStart = useMemo(
		() => new Date(bangkokToday.getFullYear() - 30, 0),
		[bangkokToday],
	);
	const calendarEndMonth = useMemo(
		() => new Date(bangkokToday.getFullYear(), bangkokToday.getMonth()),
		[bangkokToday],
	);
	const calendarDisabledMatcher = useMemo(
		() => ({ after: bangkokToday }),
		[bangkokToday],
	);

	const selectedOwnerDob = useMemo(
		() =>
			regValues.ownerDateOfBirth
				? parseLocalCalendarDate(regValues.ownerDateOfBirth)
				: undefined,
		[regValues.ownerDateOfBirth],
	);
	const formattedOwnerDobLabel = regValues.ownerDateOfBirth
		? formatThaiShortDate(regValues.ownerDateOfBirth, "")
		: "";
	const defaultOwnerDobMonth = useMemo(
		() => selectedOwnerDob ?? new Date(bangkokToday.getFullYear() - 28, 0),
		[bangkokToday, selectedOwnerDob],
	);

	const selectedPetDob = useMemo(
		() =>
			regValues.petDateOfBirth
				? parseLocalCalendarDate(regValues.petDateOfBirth)
				: undefined,
		[regValues.petDateOfBirth],
	);
	const formattedPetDobLabel = regValues.petDateOfBirth
		? formatThaiShortDate(regValues.petDateOfBirth, "")
		: "";
	const defaultPetDobMonth = useMemo(
		() => selectedPetDob ?? new Date(bangkokToday.getFullYear() - 2, 0),
		[bangkokToday, selectedPetDob],
	);

	const handleOwnerTypeChange = useCallback(
		(nextValue: string) => {
			if (nextValue !== "INDIVIDUAL" && nextValue !== "JURISTIC") return;
			const nextType: OwnerTypeDto = nextValue;
			patchRegFields({
				ownerType: nextType,
				prefix: nextType === "JURISTIC" ? "COMMERCIAL" : "MR",
				...(nextType === "JURISTIC"
					? { lastName: "", ownerDateOfBirth: "" }
					: {}),
			});
		},
		[patchRegFields],
	);

	const handlePrefixChange = useCallback(
		(nextValue: string | null) => {
			if (!nextValue) return;
			updateRegField("prefix", nextValue as OwnerPrefixDto);
		},
		[updateRegField],
	);

	const handlePhoneChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			const digits = event.target.value.replace(/\D/g, "").slice(0, 10);
			updateRegField("phoneNumber", digits);
		},
		[updateRegField],
	);

	const handleTaxIdChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			const digits = event.target.value.replace(/\D/g, "").slice(0, 13);
			updateRegField("taxId", digits);
		},
		[updateRegField],
	);

	const handleOwnerDobSelect = useCallback(
		(date: Date | undefined) => {
			updateRegField("ownerDateOfBirth", date ? toIsoCalendarDate(date) : "");
			setIsOwnerCalendarOpen(false);
		},
		[updateRegField],
	);

	const handlePetDobSelect = useCallback(
		(date: Date | undefined) => {
			updateRegField("petDateOfBirth", date ? toIsoCalendarDate(date) : "");
			setIsPetCalendarOpen(false);
		},
		[updateRegField],
	);

	const handleSpeciesGroupChange = useCallback(
		(nextValue: string | null) => {
			if (!nextValue) return;
			const nextGroup = nextValue as PetSpeciesGroup;
			const presets = WALK_IN_BREED_PRESETS_BY_SPECIES[nextGroup] ?? [];
			patchRegFields({
				speciesGroup: nextGroup,
				breedName: presets[0] ?? "ไม่ระบุ",
			});
		},
		[patchRegFields],
	);

	return {
		isOpen: isClientModalOpen,
		mode: clientModalMode,
		currentStep: clientModalStep,
		showEmergencyToggle,
		showStepper,
		showOwnerSection,
		showPetSection,
		showPrevStepButton,
		modalTitle,
		modalDescription,
		primaryActionLabel,
		handleModalOpenChange,
		handleFormSubmit,
		handleCancelModal: requestCloseClientModal,
		goToStep: goToClientModalStep,
		handlePrevStep: goPrevClientModalStep,
		regFormContainerRef,
		isAddingPetToExistingOwner,
		targetExistingOwner,
		isEmergencyFastTrack,
		setEmergencyFastTrack,
		values: regValues,
		errors: regErrors,
		isJuristicOwner,
		prefixOptions,
		genderOptions: WALK_IN_GENDER_OPTIONS,
		acquisitionOptions: WALK_IN_ACQUISITION_OPTIONS,
		speciesOptions: WALK_IN_SPECIES_OPTIONS,
		breedPresets,
		formattedPhoneValue: formatPhoneNumber(regValues.phoneNumber),
		formattedTaxIdValue: formatTaxId(regValues.taxId),
		duplicatePhoneOwner,
		duplicateTaxIdOwner,
		addressController,
		isOwnerCalendarOpen,
		setIsOwnerCalendarOpen,
		selectedOwnerDob,
		formattedOwnerDobLabel,
		ownerCalendarStart,
		defaultOwnerDobMonth,
		isPetCalendarOpen,
		setIsPetCalendarOpen,
		selectedPetDob,
		formattedPetDobLabel,
		petCalendarStart,
		defaultPetDobMonth,
		calendarEndMonth,
		calendarDisabledMatcher,
		handleOwnerTypeChange,
		handlePrefixChange,
		handleFirstNameChange: (e: ChangeEvent<HTMLInputElement>) =>
			updateRegField("firstName", e.target.value),
		handleLastNameChange: (e: ChangeEvent<HTMLInputElement>) =>
			updateRegField("lastName", e.target.value),
		handlePhoneChange,
		handleTaxIdChange,
		handleOwnerDobSelect,
		handleGenderChange: (val: string | null) => {
			if (val) updateRegField("gender", val as OwnerGenderDto);
		},
		handleAcquisitionChange: (val: string | null) => {
			if (val)
				updateRegField("acquisitionChannel", val as AcquisitionChannelDto);
		},
		handlePrivacyPolicyChange: (checked: boolean) =>
			updateRegField("privacyPolicy", checked),
		handleAppointmentConsentChange: (checked: boolean) =>
			updateRegField("appointmentConsent", checked),
		handlePetNameChange: (e: ChangeEvent<HTMLInputElement>) =>
			updateRegField("petName", e.target.value),
		handleSpeciesGroupChange,
		handleBreedNameChange: (e: ChangeEvent<HTMLInputElement>) =>
			updateRegField("breedName", e.target.value),
		handleSelectBreedPreset: (breed: string) =>
			updateRegField("breedName", breed),
		handleSexChange: (val: string) => {
			if (val) updateRegField("sex", val as PetSex);
		},
		handleReproductiveChange: (val: string) => {
			if (val) {
				updateRegField("reproductiveStatus", val as PetReproductiveStatus);
			}
		},
		handlePetDobSelect,
		handleWeightChange: (e: ChangeEvent<HTMLInputElement>) =>
			updateRegField("initialWeightKg", e.target.value),
		handleColorChange: (e: ChangeEvent<HTMLInputElement>) =>
			updateRegField("color", e.target.value),
		handleMicrochipChange: (e: ChangeEvent<HTMLInputElement>) =>
			updateRegField(
				"microchipNumber",
				e.target.value.replace(/\D/g, "").slice(0, 15),
			),
		handleTemperamentChange: (val: string) => {
			if (val) updateRegField("temperament", val as PetTemperament);
		},
		handleInitialAllergiesChange: (e: ChangeEvent<HTMLTextAreaElement>) =>
			updateRegField("initialAllergies", e.target.value),
		handleInitialConditionsChange: (e: ChangeEvent<HTMLTextAreaElement>) =>
			updateRegField("initialConditions", e.target.value),
		handleUseDuplicateOwner: switchToDuplicateOwner,
	};
}
