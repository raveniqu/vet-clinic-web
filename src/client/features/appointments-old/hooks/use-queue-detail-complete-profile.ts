import type { ChangeEvent, SubmitEvent } from "react";
import { useCallback, useMemo, useRef, useState } from "react";
import { useCompleteEmergencyProfileMutation } from "#/client/caches/appointments-old/mutates/complete-emergency-profile.mutate";
import { useQueueBoardContext } from "#/client/features/appointments-old/contexts/queue-board.context";
import { useQueueDetailContext } from "#/client/features/appointments-old/contexts/queue-detail.context";
import { WALK_IN_GENDER_OPTIONS } from "#/client/features/appointments-old/models/walk-in.model";
import {
	formatPhoneNumber,
	formatTaxId,
	formatThaiShortDate,
} from "#/client/shared/helpers/formatters";
import type { ThaiAddressFieldValues } from "#/client/shared/hooks/use-thai-address-fields";
import { useThaiAddressFields } from "#/client/shared/hooks/use-thai-address-fields";
import { getTodayBangkokIsoDate } from "#/shared/helpers/bangkok-date.helper";
import { completeEmergencyProfileInputSchema } from "#/shared/schemas/appointments-old.schema";
import type { OwnerGenderDto } from "#/shared/schemas/owners/owner-enums.schema";

export interface EmergencyProfileFormValues {
	lastName: string;
	taxId: string;
	dateOfBirth: string;
	gender: OwnerGenderDto;
	addressLine: string;
	subdistrict: string;
	district: string;
	province: string;
	postalCode: string;
	appointmentConsent: boolean;
}

export type EmergencyProfileFormErrors = Partial<
	Record<
		| "lastName"
		| "taxId"
		| "dateOfBirth"
		| "addressLine"
		| "subdistrict"
		| "district"
		| "province"
		| "postalCode",
		string
	>
>;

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

function createInitialValues(owner: {
	lastName: string | null;
	taxId: string | null;
	dateOfBirth: string | null;
	gender: OwnerGenderDto | null;
	consents: { appointment: boolean };
}): EmergencyProfileFormValues {
	return {
		lastName: owner.lastName ?? "",
		taxId: owner.taxId ?? "",
		dateOfBirth: owner.dateOfBirth ?? "",
		gender: owner.gender ?? "OTHER",
		addressLine: "",
		subdistrict: "",
		district: "",
		province: "",
		postalCode: "",
		appointmentConsent: owner.consents.appointment,
	};
}

const EMPTY_VALUES: EmergencyProfileFormValues = {
	lastName: "",
	taxId: "",
	dateOfBirth: "",
	gender: "OTHER",
	addressLine: "",
	subdistrict: "",
	district: "",
	province: "",
	postalCode: "",
	appointmentConsent: true,
};

export function useQueueDetailCompleteProfile() {
	const { entry } = useQueueDetailContext();
	const { owners } = useQueueBoardContext();
	const completeMutation = useCompleteEmergencyProfileMutation();

	const owner = useMemo(
		() =>
			entry
				? (owners.find((item) => item.ownerId === entry.ownerId) ?? null)
				: null,
		[entry, owners],
	);

	const shouldRender =
		entry !== null &&
		owner !== null &&
		entry.registrationCompleteness === "EMERGENCY_MINIMAL";

	const [prevEntryKey, setPrevEntryKey] = useState<string | null>(null);
	const [isExpanded, setIsExpanded] = useState(false);
	const [values, setValues] =
		useState<EmergencyProfileFormValues>(EMPTY_VALUES);
	const [errors, setErrors] = useState<EmergencyProfileFormErrors>({});
	const [isDobCalendarOpen, setIsDobCalendarOpen] = useState(false);
	const formContainerRef = useRef<HTMLFormElement>(null);

	const currentEntryKey = shouldRender
		? `${entry.queueEntryId}:${owner.ownerId}:${entry.registrationCompleteness}`
		: null;
	if (prevEntryKey !== currentEntryKey) {
		setPrevEntryKey(currentEntryKey);
		setIsExpanded(false);
		setErrors({});
		setIsDobCalendarOpen(false);
		setValues(owner ? createInitialValues(owner) : EMPTY_VALUES);
	}

	const isJuristicOwner = owner?.ownerType === "JURISTIC";

	const patchFields = useCallback(
		(patch: Partial<EmergencyProfileFormValues>) => {
			setValues((prev) => ({ ...prev, ...patch }));
			setErrors((prev) => {
				let changed = false;
				const next = { ...prev };
				for (const key of Object.keys(patch) as Array<
					keyof EmergencyProfileFormErrors
				>) {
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
			addressLine: values.addressLine,
			subdistrict: values.subdistrict,
			district: values.district,
			province: values.province,
			postalCode: values.postalCode,
		}),
		[
			values.addressLine,
			values.district,
			values.postalCode,
			values.province,
			values.subdistrict,
		],
	);

	const addressErrors = useMemo(
		() => ({
			addressLine: errors.addressLine,
			subdistrict: errors.subdistrict,
			district: errors.district,
			province: errors.province,
			postalCode: errors.postalCode,
		}),
		[
			errors.addressLine,
			errors.district,
			errors.postalCode,
			errors.province,
			errors.subdistrict,
		],
	);

	const handleAddressFieldChange = useCallback(
		<TKey extends keyof ThaiAddressFieldValues>(
			field: TKey,
			value: ThaiAddressFieldValues[TKey],
		) => {
			patchFields({ [field]: value });
		},
		[patchFields],
	);

	const addressController = useThaiAddressFields({
		values: addressValues,
		errors: addressErrors,
		onChangeField: handleAddressFieldChange,
		onPatchFields: patchFields,
	});

	const cleanTaxDigits = values.taxId.replace(/\D/g, "");
	const duplicateTaxOwner = useMemo(() => {
		if (!owner || cleanTaxDigits.length !== 13) return null;
		return (
			owners.find(
				(item) =>
					item.ownerId !== owner.ownerId && item.taxId === cleanTaxDigits,
			) ?? null
		);
	}, [cleanTaxDigits, owner, owners]);

	const bangkokToday = useMemo(
		() => parseLocalCalendarDate(getTodayBangkokIsoDate()) ?? new Date(),
		[],
	);
	const ownerCalendarStart = useMemo(() => new Date(1940, 0), []);
	const calendarEndMonth = useMemo(
		() => new Date(bangkokToday.getFullYear(), bangkokToday.getMonth()),
		[bangkokToday],
	);
	const calendarDisabledMatcher = useMemo(
		() => ({ after: bangkokToday }),
		[bangkokToday],
	);
	const selectedDob = useMemo(
		() =>
			values.dateOfBirth
				? parseLocalCalendarDate(values.dateOfBirth)
				: undefined,
		[values.dateOfBirth],
	);
	const formattedDobLabel = values.dateOfBirth
		? formatThaiShortDate(values.dateOfBirth, "")
		: "";
	const defaultDobMonth = useMemo(
		() => selectedDob ?? new Date(bangkokToday.getFullYear() - 28, 0),
		[bangkokToday, selectedDob],
	);

	const toggleExpanded = useCallback(() => {
		setIsExpanded((prev) => !prev);
	}, []);

	const handleCancelForm = useCallback(() => {
		setIsExpanded(false);
		setErrors({});
		if (owner) {
			setValues(createInitialValues(owner));
		}
	}, [owner]);

	const handleLastNameChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			patchFields({ lastName: event.target.value });
		},
		[patchFields],
	);

	const handleTaxIdChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			const digits = event.target.value.replace(/\D/g, "").slice(0, 13);
			patchFields({ taxId: digits });
		},
		[patchFields],
	);

	const handleDobSelect = useCallback(
		(date: Date | undefined) => {
			patchFields({ dateOfBirth: date ? toIsoCalendarDate(date) : "" });
			setIsDobCalendarOpen(false);
		},
		[patchFields],
	);

	const handleGenderChange = useCallback(
		(nextValue: string | null) => {
			if (!nextValue) return;
			patchFields({ gender: nextValue as OwnerGenderDto });
		},
		[patchFields],
	);

	const handleAppointmentConsentChange = useCallback(
		(checked: boolean) => {
			patchFields({ appointmentConsent: checked });
		},
		[patchFields],
	);

	const focusFirstInvalidControl = useCallback(() => {
		requestAnimationFrame(() => {
			const container = formContainerRef.current;
			if (!container) return;
			const target = container.querySelector<HTMLElement>(
				'[aria-invalid="true"], [data-invalid="true"] input',
			);
			target?.focus();
		});
	}, []);

	const handleSubmit = useCallback(
		async (event: SubmitEvent<HTMLFormElement>) => {
			event.preventDefault();
			if (!entry || !owner) return;

			const nextErrors: EmergencyProfileFormErrors = {};
			if (!isJuristicOwner && values.lastName.trim().length === 0) {
				nextErrors.lastName = "กรุณากรอกนามสกุลเจ้าของสัตว์";
			}
			if (duplicateTaxOwner) {
				nextErrors.taxId = `เลขประจำตัวนี้ซ้ำกับ ${duplicateTaxOwner.displayName} (${duplicateTaxOwner.ownerCode})`;
			}
			if (
				values.dateOfBirth.trim().length > 0 &&
				values.dateOfBirth > getTodayBangkokIsoDate()
			) {
				nextErrors.dateOfBirth = "วันเกิดต้องไม่เกินวันปัจจุบัน";
			}

			const payload = {
				ownerId: owner.ownerId,
				petId: entry.petId,
				lastName: isJuristicOwner ? null : values.lastName.trim() || null,
				taxId: cleanTaxDigits,
				dateOfBirth: isJuristicOwner ? null : values.dateOfBirth.trim() || null,
				gender: isJuristicOwner ? null : values.gender,
				addressLine: values.addressLine.trim(),
				subdistrict: values.subdistrict.trim(),
				district: values.district.trim(),
				province: values.province.trim(),
				postalCode: values.postalCode.trim(),
				appointmentConsent: values.appointmentConsent,
			};

			const parsed = completeEmergencyProfileInputSchema.safeParse(payload);
			if (!parsed.success) {
				for (const issue of parsed.error.issues) {
					const fieldKey = issue.path[0];
					if (
						typeof fieldKey === "string" &&
						!(fieldKey in nextErrors) &&
						(fieldKey === "taxId" ||
							fieldKey === "lastName" ||
							fieldKey === "dateOfBirth" ||
							fieldKey === "addressLine" ||
							fieldKey === "subdistrict" ||
							fieldKey === "district" ||
							fieldKey === "province" ||
							fieldKey === "postalCode")
					) {
						nextErrors[fieldKey] = issue.message;
					}
				}
			}

			if (Object.keys(nextErrors).length > 0 || !parsed.success) {
				setErrors(nextErrors);
				focusFirstInvalidControl();
				return;
			}

			try {
				await completeMutation.mutateAsync(parsed.data);
				setIsExpanded(false);
			} catch {
				// Error toast handled cleanly by QueryClient mutationCache
			}
		},
		[
			cleanTaxDigits,
			completeMutation,
			duplicateTaxOwner,
			entry,
			focusFirstInvalidControl,
			isJuristicOwner,
			owner,
			values,
		],
	);

	return {
		shouldRender,
		isExpanded,
		isSubmitting: completeMutation.isPending,
		ownerName: owner?.displayName ?? "",
		ownerPhoneLabel: owner ? formatPhoneNumber(owner.phoneNumber) : "",
		petName: entry?.petName ?? "",
		isJuristicOwner,
		values,
		errors,
		formattedTaxIdValue: formatTaxId(values.taxId),
		genderOptions: WALK_IN_GENDER_OPTIONS,
		addressController,
		formContainerRef,
		isDobCalendarOpen,
		setIsDobCalendarOpen,
		selectedDob,
		formattedDobLabel,
		ownerCalendarStart,
		defaultDobMonth,
		calendarEndMonth,
		calendarDisabledMatcher,
		toggleExpanded,
		handleCancelForm,
		handleLastNameChange,
		handleTaxIdChange,
		handleDobSelect,
		handleGenderChange,
		handleAppointmentConsentChange,
		handleSubmit,
	};
}
