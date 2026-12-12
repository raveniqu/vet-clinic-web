import { useStore } from "@tanstack/react-form";
import { useCallback, useEffect, useMemo, useRef } from "react";
import { useQueueDetailContext } from "#/client/features/appointments/contexts/queue/queue-detail.context";
import { mapCompleteProfileFormToInput } from "#/client/features/appointments/helpers/queue/queue-form-mapper.helper";
import type { QueueCompleteProfileFormValues } from "#/client/features/appointments/models/queue/queue-forms.model";
import { queueCompleteProfileFormSchema } from "#/client/features/appointments/models/queue/queue-forms.model";
import {
	extractFormErrorMessage,
	useAppForm,
} from "#/client/shared/components/app-form";
import { formatPhoneNumber } from "#/client/shared/helpers/formatters";
import type {
	ThaiAddressFieldErrors,
	ThaiAddressFieldValues,
} from "#/client/shared/hooks/use-thai-address-fields";
import { useThaiAddressFields } from "#/client/shared/hooks/use-thai-address-fields";
import type { OwnerGenderDto } from "#/shared/schemas/owners.schema";
import { useQueueActions } from "./use-queues";

const GENDER_OPTIONS: readonly { value: OwnerGenderDto; label: string }[] = [
	{ value: "MALE", label: "ชาย" },
	{ value: "FEMALE", label: "หญิง" },
	{ value: "OTHER", label: "ไม่ระบุ / อื่นๆ" },
];

function createDefaultCompleteProfileValues(
	isJuristicOwner: boolean,
): QueueCompleteProfileFormValues {
	return {
		isJuristicOwner,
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
}

export function useQueueDetailCompleteProfile() {
	const { selectedEntry, completeProfileOpen, setCompleteProfileOpen } =
		useQueueDetailContext();
	const { completeEmergencyProfile, isCompletingEmergencyProfile } =
		useQueueActions();

	const isEmergencyMinimal =
		selectedEntry?.registrationCompleteness === "EMERGENCY_MINIMAL";
	const isJuristicOwner = selectedEntry?.ownerIsJuristic ?? false;

	const form = useAppForm({
		defaultValues: createDefaultCompleteProfileValues(isJuristicOwner),
		validators: {
			onSubmit: queueCompleteProfileFormSchema,
		},
		onSubmit: async ({ value }) => {
			if (!selectedEntry) return;
			await completeEmergencyProfile(
				mapCompleteProfileFormToInput(selectedEntry, value),
			);
			setCompleteProfileOpen(false);
		},
	});

	const selectedQueueEntryId = selectedEntry?.queueEntryId ?? null;
	const lastResetEntryIdRef = useRef<number | null>(selectedQueueEntryId);
	useEffect(() => {
		if (lastResetEntryIdRef.current === selectedQueueEntryId) return;
		lastResetEntryIdRef.current = selectedQueueEntryId;
		form.reset(createDefaultCompleteProfileValues(isJuristicOwner));
	}, [form, isJuristicOwner, selectedQueueEntryId]);

	const addressValues = useStore(
		form.store,
		(state): ThaiAddressFieldValues => ({
			addressLine: state.values.addressLine,
			subdistrict: state.values.subdistrict,
			district: state.values.district,
			province: state.values.province,
			postalCode: state.values.postalCode,
		}),
	);

	const addressErrors = useStore(
		form.store,
		(state): ThaiAddressFieldErrors => ({
			addressLine: extractFormErrorMessage(
				state.fieldMeta.addressLine?.errors?.[0],
			),
			subdistrict: extractFormErrorMessage(
				state.fieldMeta.subdistrict?.errors?.[0],
			),
			district: extractFormErrorMessage(state.fieldMeta.district?.errors?.[0]),
			province: extractFormErrorMessage(state.fieldMeta.province?.errors?.[0]),
			postalCode: extractFormErrorMessage(
				state.fieldMeta.postalCode?.errors?.[0],
			),
		}),
	);

	const handleAddressFieldChange = useCallback(
		<TKey extends keyof ThaiAddressFieldValues>(
			field: TKey,
			value: ThaiAddressFieldValues[TKey],
		) => {
			switch (field) {
				case "addressLine":
					form.setFieldValue("addressLine", value);
					break;
				case "subdistrict":
					form.setFieldValue("subdistrict", value);
					break;
				case "district":
					form.setFieldValue("district", value);
					break;
				case "province":
					form.setFieldValue("province", value);
					break;
				case "postalCode":
					form.setFieldValue("postalCode", value);
					break;
			}
		},
		[form],
	);

	const handleAddressPatch = useCallback(
		(patch: Partial<ThaiAddressFieldValues>) => {
			if (patch.addressLine !== undefined) {
				form.setFieldValue("addressLine", patch.addressLine);
			}
			if (patch.subdistrict !== undefined) {
				form.setFieldValue("subdistrict", patch.subdistrict);
			}
			if (patch.district !== undefined) {
				form.setFieldValue("district", patch.district);
			}
			if (patch.province !== undefined) {
				form.setFieldValue("province", patch.province);
			}
			if (patch.postalCode !== undefined) {
				form.setFieldValue("postalCode", patch.postalCode);
			}
		},
		[form],
	);

	const addressController = useThaiAddressFields({
		values: addressValues,
		errors: addressErrors,
		onChangeField: handleAddressFieldChange,
		onPatchFields: handleAddressPatch,
	});

	const toggleExpanded = useCallback(() => {
		setCompleteProfileOpen(!completeProfileOpen);
	}, [completeProfileOpen, setCompleteProfileOpen]);

	const genderOptions = useMemo(() => [...GENDER_OPTIONS], []);

	return {
		shouldRender: Boolean(selectedEntry && isEmergencyMinimal),
		petName: selectedEntry?.petName ?? "",
		ownerName: selectedEntry?.ownerName ?? "",
		ownerPhoneLabel: selectedEntry
			? formatPhoneNumber(selectedEntry.ownerPhone)
			: "",
		isJuristicOwner,
		isExpanded: completeProfileOpen,
		toggleExpanded,
		form,
		isPending: isCompletingEmergencyProfile,
		genderOptions,
		addressController,
	};
}
