import { useQuery } from "@tanstack/react-query";
import type { ChangeEvent } from "react";
import { useCallback, useMemo } from "react";
import { getOwnersQuery } from "#/client/caches/owners/queries/get-owners.query";
import { getOwnerDisplayName } from "#/client/shared/helpers/owner-display.helper";
import { useDebouncedValue } from "#/client/shared/hooks/use-debounced-value";
import {
	useFormErrors,
	useFormValues,
} from "#/client/shared/hooks/use-multi-step-form";
import {
	acquisitionChannelSchema,
	ownerPrefixSchema,
	ownerTypeSchema,
} from "#/shared/schemas/owners/owner-enums.schema";
import { useOwnerFormContext } from "../contexts/owner-form.context";
import { useOwnerTaxIdDuplicateCheck } from "./use-owner-tax-id-duplicate-check";

const OWNER_STEP_1_KEYS = [
	"ownerType",
	"prefix",
	"firstName",
	"lastName",
	"taxId",
	"phoneNumber",
	"lineId",
	"email",
	"acquisitionChannel",
] as const;

export function useOwnerIdentityContactForm() {
	const {
		form,
		isOpen,
		isEdit,
		editingOwnerId,
		conflictBanner,
		setFieldValue,
	} = useOwnerFormContext();
	const values = useFormValues(form, OWNER_STEP_1_KEYS);
	const errors = useFormErrors(form, OWNER_STEP_1_KEYS);

	const isJuristic = values.ownerType === "JURISTIC";

	const trimmedPhone = values.phoneNumber.trim();
	const debouncedPhone = useDebouncedValue(trimmedPhone, 400);
	const isPhoneSearchEnabled = isOpen && /^[0-9]{9,10}$/.test(debouncedPhone);

	const phoneCheckQuery = useQuery({
		...getOwnersQuery({
			page: 1,
			limit: 5,
			search: debouncedPhone,
			sort: "created_at:desc",
		}),
		enabled: isPhoneSearchEnabled,
		staleTime: 10_000,
	});

	const duplicatePhoneOwner = useMemo(() => {
		if (!isPhoneSearchEnabled || !phoneCheckQuery.data) return null;
		const matched = phoneCheckQuery.data.data.find(
			(item) =>
				item.phoneNumber === debouncedPhone &&
				(!isEdit || item.ownerId !== editingOwnerId),
		);
		if (!matched) return null;
		return {
			displayName: getOwnerDisplayName(matched),
			ownerCode: matched.ownerCode,
		};
	}, [
		isPhoneSearchEnabled,
		phoneCheckQuery.data,
		debouncedPhone,
		isEdit,
		editingOwnerId,
	]);

	const duplicateTaxIdOwner = useOwnerTaxIdDuplicateCheck(
		values.taxId,
		isJuristic,
	);

	const handleOwnerTypeChange = useCallback(
		(nextValue: unknown) => {
			if (isEdit) return;
			const parsed = ownerTypeSchema.safeParse(nextValue);
			if (parsed.success) {
				setFieldValue("ownerType", parsed.data);
			}
		},
		[isEdit, setFieldValue],
	);

	const handlePrefixChange = useCallback(
		(nextValue: string | null) => {
			const parsed = ownerPrefixSchema.safeParse(nextValue);
			if (parsed.success) {
				setFieldValue("prefix", parsed.data);
			}
		},
		[setFieldValue],
	);

	const handleFirstNameChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			setFieldValue("firstName", event.target.value);
		},
		[setFieldValue],
	);

	const handleLastNameChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			setFieldValue("lastName", event.target.value);
		},
		[setFieldValue],
	);

	const handleTaxIdChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			setFieldValue(
				"taxId",
				event.target.value.replace(/\D/g, "").slice(0, 13),
			);
		},
		[setFieldValue],
	);

	const handlePhoneNumberChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			setFieldValue(
				"phoneNumber",
				event.target.value.replace(/\D/g, "").slice(0, 10),
			);
		},
		[setFieldValue],
	);

	const handleLineIdChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			setFieldValue("lineId", event.target.value);
		},
		[setFieldValue],
	);

	const handleEmailChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			setFieldValue("email", event.target.value);
		},
		[setFieldValue],
	);

	const handleAcquisitionChannelChange = useCallback(
		(nextValue: string | null) => {
			const parsed = acquisitionChannelSchema.safeParse(nextValue);
			if (parsed.success) {
				setFieldValue("acquisitionChannel", parsed.data);
			}
		},
		[setFieldValue],
	);

	return {
		values,
		errors,
		isEdit,
		isJuristic,
		conflictBanner,
		duplicatePhoneOwner,
		duplicateTaxIdOwner,
		handleOwnerTypeChange,
		handlePrefixChange,
		handleFirstNameChange,
		handleLastNameChange,
		handleTaxIdChange,
		handlePhoneNumberChange,
		handleLineIdChange,
		handleEmailChange,
		handleAcquisitionChannelChange,
	};
}
