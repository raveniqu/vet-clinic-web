import { useQuery } from "@tanstack/react-query";
import type { ChangeEvent } from "react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { getOwnersQuery } from "#/client/caches/owners/queries/get-owners.query";
import { getOwnerDisplayName } from "#/client/features/owners/models/owners-table.model";
import {
	useFormErrors,
	useFormValues,
} from "#/client/shared/hooks/use-wizard-form";
import type { OwnerListItem } from "#/shared/schemas/owners.schema";
import { usePetFormContext } from "../contexts/pet-form.context";
import {
	mapOwnerListItemToSnapshot,
	mapOwnerListItemToSummary,
} from "../models/pet-form.model";

const PET_PRIMARY_KEYS = ["petName", "ownerId"] as const;

function useDebouncedValue(value: string, delayMs: number): string {
	const [debounced, setDebounced] = useState(value);

	useEffect(() => {
		const timer = setTimeout(() => {
			setDebounced(value);
		}, delayMs);
		return () => clearTimeout(timer);
	}, [value, delayMs]);

	return debounced;
}

export function usePetPrimaryInfo() {
	const {
		form,
		isOpen,
		isEdit,
		initialOwnerId,
		setFieldValue,
		selectedOwnerSummary,
		setSelectedOwnerSummary,
		setSelectedOwnerDetail,
		availableOwners,
		requestCreateOwner,
	} = usePetFormContext();

	const values = useFormValues(form, PET_PRIMARY_KEYS);
	const errors = useFormErrors(form, PET_PRIMARY_KEYS);
	const [searchQuery, setSearchQuery] = useState("");
	const debouncedSearchQuery = useDebouncedValue(searchQuery.trim(), 300);
	const hasLocalOwners = availableOwners !== undefined;

	const ownersQuery = useQuery({
		...getOwnersQuery({
			page: 1,
			limit: 20,
			search:
				debouncedSearchQuery.length > 0 ? debouncedSearchQuery : undefined,
			sort: "created_at:desc",
		}),
		enabled: isOpen && !selectedOwnerSummary && !hasLocalOwners,
	});

	const owners = useMemo(() => {
		if (!hasLocalOwners) {
			return ownersQuery.data?.data ?? [];
		}
		const query = debouncedSearchQuery.toLowerCase();
		if (!query) {
			return [...availableOwners];
		}
		return availableOwners.filter((owner) => {
			const displayName = getOwnerDisplayName(owner).toLowerCase();
			return (
				displayName.includes(query) ||
				owner.phoneNumber.toLowerCase().includes(query) ||
				owner.ownerCode.toLowerCase().includes(query)
			);
		});
	}, [
		availableOwners,
		debouncedSearchQuery,
		hasLocalOwners,
		ownersQuery.data?.data,
	]);

	const selectedOwner = useMemo(
		() => owners.find((owner) => owner.ownerId === values.ownerId) ?? null,
		[owners, values.ownerId],
	);

	useEffect(() => {
		if (!isOpen) {
			setSearchQuery("");
		}
	}, [isOpen]);

	const handlePetNameChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			setFieldValue("petName", event.target.value);
		},
		[setFieldValue],
	);

	const handleSelectOwner = useCallback(
		(owner: OwnerListItem | null) => {
			if (!owner) return;
			setFieldValue("ownerId", owner.ownerId);
			setSelectedOwnerSummary(mapOwnerListItemToSummary(owner));
			setSelectedOwnerDetail(mapOwnerListItemToSnapshot(owner));
			setSearchQuery("");
		},
		[setFieldValue, setSelectedOwnerDetail, setSelectedOwnerSummary],
	);

	const handleClearOwner = useCallback(() => {
		setSelectedOwnerSummary(null);
		setSelectedOwnerDetail(null);
		setFieldValue("ownerId", null);
		setSearchQuery("");
	}, [setFieldValue, setSelectedOwnerDetail, setSelectedOwnerSummary]);

	const openNewOwnerModal = useCallback(() => {
		requestCreateOwner();
	}, [requestCreateOwner]);

	const getOwnerLabel = useCallback(
		(owner: OwnerListItem) => getOwnerDisplayName(owner),
		[],
	);

	const isOwnerEqualToValue = useCallback(
		(a: OwnerListItem, b: OwnerListItem) => a.ownerId === b.ownerId,
		[],
	);

	const hasOwnerChanged =
		isEdit &&
		initialOwnerId !== null &&
		values.ownerId !== null &&
		values.ownerId !== initialOwnerId;

	return {
		isEdit,
		hasOwnerChanged,
		petName: values.petName,
		petNameError: errors.petName,
		handlePetNameChange,
		owners,
		isLoadingOwners: hasLocalOwners ? false : ownersQuery.isFetching,
		isOwnersError: hasLocalOwners ? false : ownersQuery.isError,
		setSearchQuery,
		selectedOwner,
		selectedOwnerSummary,
		ownerError: errors.ownerId,
		handleSelectOwner,
		handleClearOwner,
		openNewOwnerModal,
		getOwnerLabel,
		isOwnerEqualToValue,
	};
}
