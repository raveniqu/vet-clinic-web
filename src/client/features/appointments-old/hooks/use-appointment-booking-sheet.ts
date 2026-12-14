import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useAppointmentsOverlaysContext } from "#/client/features/appointments-old/contexts/appointments-overlays.context";
import { useAppointmentsWorkspaceContext } from "#/client/features/appointments-old/contexts/appointments-workspace.context";
import {
	getPetStatusMeta,
	getTemperamentCautionLabel,
} from "#/client/features/appointments-old/models/appointment-transitions.helpers";
import {
	buildTimeSlotMinutes,
	CALENDAR_END_MINUTE,
	CALENDAR_START_MINUTE,
} from "#/client/features/appointments-old/models/appointments-calendar.helpers";
import {
	evaluateSlotAvailability,
	findNextAvailableSlots,
} from "#/client/shared/helpers/appointment-slot-availability.helper";
import {
	buildBangkokIsoDateTime,
	formatDateToIsoDate,
	formatMinutesToHhMm,
	parseIsoDateToUtcNoon,
} from "#/client/shared/helpers/bangkok-time.helper";
import type {
	PetOwnerComboboxOwnerItem,
	PetOwnerComboboxPetItem,
} from "#/client/shared/hooks/use-pet-owner-combobox";
import { usePetOwnerCombobox } from "#/client/shared/hooks/use-pet-owner-combobox";
import type { CoreSpeciesGroupDto } from "#/shared/schemas/core/core-enums.schema";

export interface BookingPetOption {
	petId: number;
	ownerId: number;
	petCode: string;
	petName: string;
	speciesName: string;
	speciesGroup: CoreSpeciesGroupDto;
	breedName: string;
	ageLabel: string;
	ownerName: string;
	ownerPhone: string;
	status: "ACTIVE" | "INACTIVE" | "LOST" | "TRANSFERRED" | "DECEASED";
	temperament: "DOCILE" | "NERVOUS" | "AGGRESSIVE" | "NEEDS_MUZZLE";
	appointmentConsent: boolean;
	searchLabel: string;
}

const BASE_DURATION_OPTIONS = [
	15, 20, 30, 45, 60, 75, 90, 105, 120, 150, 180, 240,
] as const;

export function useAppointmentBookingSheet() {
	const {
		vets,
		serviceCatalogs,
		businessHours,
		closures,
		workSchedules,
		approvedLeaves,
		scheduleExceptions,
		appointments,
		owners,
		pets,
		createAppointment,
		updateAppointment,
		getVetDisplayName,
	} = useAppointmentsWorkspaceContext();
	const {
		activeOverlay,
		bookingDraft,
		bookingValidationError,
		setBookingValidationError,
		setBookingDraft,
		closeActiveOverlay,
		requestCreateOwnerFromBooking,
		requestCreatePetFromBooking,
	} = useAppointmentsOverlaysContext();

	const isOpen = activeOverlay?.kind === "BOOKING" && bookingDraft !== null;
	const isEdit = bookingDraft?.mode === "edit";

	const [petSearchQuery, setPetSearchQuery] = useState("");
	const [isDatePopoverOpen, setIsDatePopoverOpen] = useState(false);
	const sheetBodyRef = useRef<HTMLDivElement | null>(null);

	useEffect(() => {
		if (!isOpen) {
			setPetSearchQuery("");
			setIsDatePopoverOpen(false);
		}
	}, [isOpen]);

	const ownerById = useMemo(
		() => new Map(owners.map((owner) => [owner.ownerId, owner])),
		[owners],
	);

	const petOptions = useMemo<readonly BookingPetOption[]>(() => {
		return pets
			.map((pet) => {
				const owner = ownerById.get(pet.ownerId);
				if (!owner) return null;
				return {
					petId: pet.petId,
					ownerId: pet.ownerId,
					petCode: pet.petCode,
					petName: pet.petName,
					speciesName: pet.speciesName,
					speciesGroup: pet.speciesGroup,
					breedName: pet.breedName,
					ageLabel: pet.ageLabel,
					ownerName: owner.displayName,
					ownerPhone: owner.phoneNumber,
					status: pet.status,
					temperament: pet.temperament,
					appointmentConsent: owner.appointmentConsent,
					searchLabel: `${pet.petName} ${pet.petCode} ${owner.displayName} ${owner.phoneNumber}`,
				};
			})
			.filter((item): item is BookingPetOption => item !== null);
	}, [ownerById, pets]);

	const selectedPetOption = useMemo(
		() =>
			bookingDraft?.petId
				? (petOptions.find((item) => item.petId === bookingDraft.petId) ?? null)
				: null,
		[bookingDraft?.petId, petOptions],
	);

	const selectedOwner = useMemo(
		() =>
			bookingDraft?.ownerId
				? (ownerById.get(bookingDraft.ownerId) ?? null)
				: null,
		[bookingDraft?.ownerId, ownerById],
	);

	const petComboboxItems = useMemo<readonly PetOwnerComboboxPetItem[]>(() => {
		return petOptions.map((opt) => {
			const statusMeta = getPetStatusMeta(opt.status);
			const isPreferredOwner =
				bookingDraft?.ownerId !== null && bookingDraft?.ownerId === opt.ownerId;
			const availabilityOrder = !statusMeta.canBook
				? 2
				: isPreferredOwner
					? 0
					: 1;
			return {
				petId: opt.petId,
				ownerId: opt.ownerId,
				petCode: opt.petCode,
				petName: opt.petName,
				speciesName: opt.speciesName,
				speciesGroup: opt.speciesGroup,
				breedName: opt.breedName,
				ownerDisplayName: opt.ownerName,
				ownerCode: "",
				ownerPhoneNumber: opt.ownerPhone,
				disabled: !statusMeta.canBook,
				badgeLabel: !statusMeta.canBook ? statusMeta.label : null,
				badgeTone: !statusMeta.canBook
					? opt.status === "DECEASED"
						? "negative"
						: "ghost"
					: null,
				availabilityOrder,
			};
		});
	}, [bookingDraft?.ownerId, petOptions]);

	const ownerComboboxItems = useMemo<
		readonly PetOwnerComboboxOwnerItem[]
	>(() => {
		const petsByOwner = new Map<number, BookingPetOption[]>();
		for (const petOpt of petOptions) {
			const bucket = petsByOwner.get(petOpt.ownerId) ?? [];
			bucket.push(petOpt);
			petsByOwner.set(petOpt.ownerId, bucket);
		}
		return owners.map((owner) => {
			const ownerPets = petsByOwner.get(owner.ownerId) ?? [];
			return {
				ownerId: owner.ownerId,
				ownerCode: owner.ownerCode,
				displayName: owner.displayName,
				phoneNumber: owner.phoneNumber,
				petCount: ownerPets.length,
				petNamesPreview: ownerPets.map((item) => item.petName).join(", "),
			};
		});
	}, [owners, petOptions]);

	const handleSelectPetFromCombobox = useCallback(
		(petItem: PetOwnerComboboxPetItem) => {
			setBookingValidationError(null);
			setBookingDraft((prev) =>
				prev
					? {
							...prev,
							ownerId: petItem.ownerId,
							petId: petItem.petId,
						}
					: null,
			);
			setPetSearchQuery("");
		},
		[setBookingDraft, setBookingValidationError],
	);

	const handleAddPetForOwnerFromCombobox = useCallback(
		(ownerId: number) => {
			requestCreatePetFromBooking(ownerId);
		},
		[requestCreatePetFromBooking],
	);

	const petOwnerCombobox = usePetOwnerCombobox({
		pets: petComboboxItems,
		owners: ownerComboboxItems,
		searchQuery: petSearchQuery,
		onSearchQueryChange: setPetSearchQuery,
		onSelectPet: handleSelectPetFromCombobox,
		onAddPetForOwner: handleAddPetForOwnerFromCombobox,
	});

	const handleClearSelectedPet = useCallback(() => {
		setBookingDraft((prev) =>
			prev
				? {
						...prev,
						ownerId: null,
						petId: null,
					}
				: null,
		);
		setPetSearchQuery("");
	}, [setBookingDraft]);

	const handleDateSelect = useCallback(
		(date: Date | undefined) => {
			if (!date) return;
			const nextIso = formatDateToIsoDate(date);
			setBookingValidationError(null);
			setBookingDraft((prev) =>
				prev ? { ...prev, appointmentDate: nextIso } : null,
			);
			setIsDatePopoverOpen(false);
		},
		[setBookingDraft, setBookingValidationError],
	);

	const startTimeOptions = useMemo(
		() =>
			buildTimeSlotMinutes(
				CALENDAR_START_MINUTE,
				CALENDAR_END_MINUTE - 15,
				15,
			).map((min) => {
				const timeLabel = `${formatMinutesToHhMm(min)} น.`;
				if (!bookingDraft) {
					return { value: String(min), label: timeLabel, disabled: false };
				}
				const evalSlot = evaluateSlotAvailability({
					appointmentDate: bookingDraft.appointmentDate,
					startMinuteOfDay: min,
					endMinuteOfDay: min + bookingDraft.durationMinutes,
					veterinarianId: bookingDraft.veterinarianId,
					petId: bookingDraft.petId,
					petStatus: selectedPetOption?.status ?? null,
					appointmentType: bookingDraft.appointmentType,
					ignoreAppointmentId: bookingDraft.editingAppointmentId,
					businessHours,
					closures,
					workSchedules,
					approvedLeaves,
					scheduleExceptions,
					appointments,
				});
				return {
					value: String(min),
					label: evalSlot.isAvailable ? timeLabel : `${timeLabel} (ไม่ว่าง)`,
					disabled: !evalSlot.isAvailable,
				};
			}),
		[
			appointments,
			approvedLeaves,
			bookingDraft,
			businessHours,
			closures,
			scheduleExceptions,
			selectedPetOption?.status,
			workSchedules,
		],
	);

	const handleStartTimeChange = useCallback(
		(val: string | null) => {
			if (!val) return;
			const nextMin = Number(val);
			if (!Number.isFinite(nextMin)) return;
			setBookingValidationError(null);
			setBookingDraft((prev) =>
				prev ? { ...prev, startMinuteOfDay: nextMin } : null,
			);
		},
		[setBookingDraft, setBookingValidationError],
	);

	const durationOptions = useMemo(() => {
		const values = new Set<number>(BASE_DURATION_OPTIONS);
		if (bookingDraft?.durationMinutes) {
			values.add(bookingDraft.durationMinutes);
		}
		return Array.from(values)
			.sort((a, b) => a - b)
			.map((mins) => ({
				value: String(mins),
				label: `${mins} นาที`,
			}));
	}, [bookingDraft?.durationMinutes]);

	const handleDurationChange = useCallback(
		(val: string | null) => {
			if (!val) return;
			const nextDuration = Number(val);
			if (!Number.isFinite(nextDuration)) return;
			setBookingValidationError(null);
			setBookingDraft((prev) =>
				prev ? { ...prev, durationMinutes: nextDuration } : null,
			);
		},
		[setBookingDraft, setBookingValidationError],
	);

	const vetOptions = useMemo(
		() => [
			{
				value: "UNASSIGNED",
				label: "ยังไม่ระบุสัตวแพทย์",
				disabled: false,
			},
			...vets.map((vet) => {
				const baseLabel = `${vet.fullName} (${vet.specialty})`;
				if (!bookingDraft) {
					return {
						value: String(vet.employeeId),
						label: baseLabel,
						disabled: false,
					};
				}
				const evalVet = evaluateSlotAvailability({
					appointmentDate: bookingDraft.appointmentDate,
					startMinuteOfDay: bookingDraft.startMinuteOfDay,
					endMinuteOfDay:
						bookingDraft.startMinuteOfDay + bookingDraft.durationMinutes,
					veterinarianId: vet.employeeId,
					petId: bookingDraft.petId,
					petStatus: selectedPetOption?.status ?? null,
					appointmentType: bookingDraft.appointmentType,
					ignoreAppointmentId: bookingDraft.editingAppointmentId,
					businessHours,
					closures,
					workSchedules,
					approvedLeaves,
					scheduleExceptions,
					appointments,
				});
				const isCurrentVetInEdit =
					isEdit && bookingDraft.veterinarianId === vet.employeeId;
				return {
					value: String(vet.employeeId),
					label: evalVet.isAvailable ? baseLabel : `${baseLabel} — ไม่ว่างเวลานี้`,
					disabled: isEdit && !isCurrentVetInEdit && !evalVet.isAvailable,
				};
			}),
		],
		[
			appointments,
			approvedLeaves,
			bookingDraft,
			businessHours,
			closures,
			isEdit,
			scheduleExceptions,
			selectedPetOption?.status,
			vets,
			workSchedules,
		],
	);

	const handleVetChange = useCallback(
		(val: string | null) => {
			if (!val) return;
			const nextVetId = val === "UNASSIGNED" ? null : Number(val);
			setBookingValidationError(null);
			setBookingDraft((prev) =>
				prev ? { ...prev, veterinarianId: nextVetId } : null,
			);
		},
		[setBookingDraft, setBookingValidationError],
	);

	const handleReasonChange = useCallback(
		(value: string) => {
			setBookingValidationError((prev) =>
				prev?.field === "reason" ? null : prev,
			);
			setBookingDraft((prev) =>
				prev ? { ...prev, appointmentReason: value } : null,
			);
		},
		[setBookingDraft, setBookingValidationError],
	);

	const handleInternalNotesChange = useCallback(
		(value: string) => {
			setBookingDraft((prev) =>
				prev ? { ...prev, internalNotes: value } : null,
			);
		},
		[setBookingDraft],
	);

	const handleConfirmImmediatelyChange = useCallback(
		(checked: boolean) => {
			setBookingDraft((prev) =>
				prev ? { ...prev, confirmImmediately: checked } : null,
			);
		},
		[setBookingDraft],
	);

	const slotEvaluation = useMemo(() => {
		if (!bookingDraft) {
			return {
				isAvailable: true,
				hardConflicts: [],
				advisories: [],
			};
		}
		return evaluateSlotAvailability({
			appointmentDate: bookingDraft.appointmentDate,
			startMinuteOfDay: bookingDraft.startMinuteOfDay,
			endMinuteOfDay:
				bookingDraft.startMinuteOfDay + bookingDraft.durationMinutes,
			veterinarianId: bookingDraft.veterinarianId,
			petId: bookingDraft.petId,
			petStatus: selectedPetOption?.status ?? null,
			appointmentType: bookingDraft.appointmentType,
			ignoreAppointmentId: bookingDraft.editingAppointmentId,
			businessHours,
			closures,
			workSchedules,
			approvedLeaves,
			scheduleExceptions,
			appointments,
		});
	}, [
		appointments,
		approvedLeaves,
		bookingDraft,
		businessHours,
		closures,
		scheduleExceptions,
		selectedPetOption?.status,
		workSchedules,
	]);

	const suggestedSlots = useMemo(() => {
		if (!bookingDraft || isEdit || slotEvaluation.isAvailable) return [];
		return findNextAvailableSlots({
			appointmentDate: bookingDraft.appointmentDate,
			durationMinutes: bookingDraft.durationMinutes,
			fromMinuteOfDay: CALENDAR_START_MINUTE,
			limit: 4,
			veterinarianId: bookingDraft.veterinarianId,
			petId: bookingDraft.petId,
			petStatus: selectedPetOption?.status ?? null,
			appointmentType: bookingDraft.appointmentType,
			ignoreAppointmentId: bookingDraft.editingAppointmentId,
			businessHours,
			closures,
			workSchedules,
			approvedLeaves,
			scheduleExceptions,
			appointments,
		}).map((slot) => ({
			startMinuteOfDay: slot.startMinuteOfDay,
			label: `${formatMinutesToHhMm(slot.startMinuteOfDay)}–${formatMinutesToHhMm(slot.endMinuteOfDay)} น.`,
		}));
	}, [
		appointments,
		approvedLeaves,
		bookingDraft,
		businessHours,
		closures,
		isEdit,
		scheduleExceptions,
		selectedPetOption?.status,
		slotEvaluation.isAvailable,
		workSchedules,
	]);

	const applySuggestedSlot = useCallback(
		(startMinuteOfDay: number) => {
			setBookingValidationError(null);
			setBookingDraft((prev) => (prev ? { ...prev, startMinuteOfDay } : null));
		},
		[setBookingDraft, setBookingValidationError],
	);

	const focusInvalidTarget = useCallback(
		(field: "pet" | "services" | "schedule" | "reason") => {
			requestAnimationFrame(() => {
				const container = sheetBodyRef.current;
				if (!container) return;
				const selectorMap: Record<typeof field, string> = {
					pet: "#booking-pet-combobox, [data-booking-section='pet']",
					services:
						"#booking-service-picker-trigger, [data-booking-section='services']",
					schedule: "#booking-start-time, [data-booking-section='schedule']",
					reason: "#booking-reason",
				};
				const target = container.querySelector<HTMLElement>(selectorMap[field]);
				if (!target) return;
				const reduceMotion = window.matchMedia(
					"(prefers-reduced-motion: reduce)",
				).matches;
				target.focus({ preventScroll: true });
				target.scrollIntoView({
					behavior: reduceMotion ? "auto" : "smooth",
					block: "center",
				});
			});
		},
		[],
	);

	const handleSubmit = useCallback(async () => {
		if (!bookingDraft) return;
		if (!bookingDraft.ownerId || !bookingDraft.petId) {
			setBookingValidationError({
				field: "pet",
				message: "กรุณาเลือกสัตว์เลี้ยงและเจ้าของก่อนบันทึกนัดหมาย",
			});
			focusInvalidTarget("pet");
			return;
		}
		if (
			selectedPetOption &&
			!getPetStatusMeta(selectedPetOption.status).canBook
		) {
			setBookingValidationError({
				field: "pet",
				message: `ไม่สามารถสร้างนัดให้สัตว์เลี้ยงสถานะ "${getPetStatusMeta(selectedPetOption.status).label}" ได้`,
			});
			focusInvalidTarget("pet");
			return;
		}
		if (bookingDraft.selectedServiceIds.length === 0) {
			setBookingValidationError({
				field: "services",
				message: "กรุณาเลือกบริการอย่างน้อย 1 รายการก่อนบันทึกนัดหมาย",
			});
			focusInvalidTarget("services");
			return;
		}
		if (!slotEvaluation.isAvailable) {
			setBookingValidationError({
				field: "schedule",
				message:
					slotEvaluation.hardConflicts[0]?.message ??
					"ช่วงเวลาที่เลือกไม่สามารถจองได้",
			});
			focusInvalidTarget("schedule");
			return;
		}
		if (bookingDraft.appointmentReason.trim().length === 0) {
			setBookingValidationError({
				field: "reason",
				message: "กรุณาระบุเหตุผลการนัดหมายหรืออาการเบื้องต้น",
			});
			focusInvalidTarget("reason");
			return;
		}

		setBookingValidationError(null);

		const selectedServices = serviceCatalogs
			.filter((srv) =>
				bookingDraft.selectedServiceIds.includes(srv.serviceCatalogId),
			)
			.map((srv) => ({
				serviceCatalogId: srv.serviceCatalogId,
				serviceCodeSnapshot: srv.serviceCode,
				serviceNameSnapshot: srv.serviceName,
				durationMinutes: srv.defaultDurationMinutes,
				notes: null,
			}));

		if (bookingDraft.mode === "edit" && bookingDraft.editingAppointmentId) {
			const updated = await updateAppointment({
				appointmentId: bookingDraft.editingAppointmentId,
				appointmentType: bookingDraft.appointmentType,
				veterinarianId: bookingDraft.veterinarianId,
				appointmentReason: bookingDraft.appointmentReason.trim(),
				bookingChannel: bookingDraft.bookingChannel,
				internalNotes: bookingDraft.internalNotes.trim() || null,
				services: selectedServices,
			});
			if (updated) {
				closeActiveOverlay();
			}
			return;
		}

		const scheduledStartAt = buildBangkokIsoDateTime(
			bookingDraft.appointmentDate,
			bookingDraft.startMinuteOfDay,
		);
		const scheduledEndAt = buildBangkokIsoDateTime(
			bookingDraft.appointmentDate,
			bookingDraft.startMinuteOfDay + bookingDraft.durationMinutes,
		);

		const created = await createAppointment({
			ownerId: bookingDraft.ownerId,
			petId: bookingDraft.petId,
			appointmentType: bookingDraft.appointmentType,
			appointmentDate: bookingDraft.appointmentDate,
			scheduledStartAt,
			scheduledEndAt,
			veterinarianId: bookingDraft.veterinarianId,
			appointmentReason: bookingDraft.appointmentReason.trim(),
			bookingChannel: bookingDraft.bookingChannel,
			internalNotes: bookingDraft.internalNotes.trim() || null,
			services: selectedServices,
			confirmImmediately: bookingDraft.confirmImmediately,
			linkedFollowUpId: bookingDraft.linkedFollowUpId,
			linkedVaccinePlanId: bookingDraft.linkedVaccinePlanId,
		});

		if (created) {
			closeActiveOverlay();
		}
	}, [
		bookingDraft,
		closeActiveOverlay,
		createAppointment,
		focusInvalidTarget,
		selectedPetOption,
		serviceCatalogs,
		setBookingValidationError,
		slotEvaluation.hardConflicts,
		slotEvaluation.isAvailable,
		updateAppointment,
	]);

	const selectedDateObj = useMemo(
		() =>
			bookingDraft
				? parseIsoDateToUtcNoon(bookingDraft.appointmentDate)
				: undefined,
		[bookingDraft],
	);

	const petCautionLabel = selectedPetOption
		? getTemperamentCautionLabel(selectedPetOption.temperament)
		: null;
	const petStatusMeta = selectedPetOption
		? getPetStatusMeta(selectedPetOption.status)
		: null;

	return {
		isOpen,
		isEdit,
		draft: bookingDraft,
		sheetBodyRef,
		closeSheet: closeActiveOverlay,
		petOwnerCombobox,
		selectedPetOption,
		selectedOwner,
		petCautionLabel,
		petStatusMeta,
		handleClearSelectedPet,
		handleOpenNewOwner: requestCreateOwnerFromBooking,
		handleOpenNewPet: () =>
			requestCreatePetFromBooking(selectedOwner?.ownerId ?? null),
		handleAddPetForSelectedOwner: () => {
			if (selectedPetOption) {
				requestCreatePetFromBooking(selectedPetOption.ownerId);
			}
		},
		selectedDateObj,
		isDatePopoverOpen,
		setIsDatePopoverOpen,
		handleDateSelect,
		startTimeOptions,
		handleStartTimeChange,
		durationOptions,
		handleDurationChange,
		vetOptions,
		handleVetChange,
		selectedVetName: bookingDraft
			? getVetDisplayName(bookingDraft.veterinarianId)
			: "",
		handleReasonChange,
		handleInternalNotesChange,
		handleConfirmImmediatelyChange,
		slotEvaluation,
		suggestedSlots,
		applySuggestedSlot,
		submitError: bookingValidationError?.message ?? null,
		reasonError:
			bookingValidationError?.field === "reason"
				? bookingValidationError.message
				: null,
		handleSubmit,
	};
}
