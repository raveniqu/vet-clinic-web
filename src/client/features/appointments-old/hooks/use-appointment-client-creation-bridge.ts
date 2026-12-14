import { useEffect, useRef } from "react";
import { useAppointmentsOverlaysContext } from "#/client/features/appointments-old/contexts/appointments-overlays.context";
import { useAppointmentsWorkspaceContext } from "#/client/features/appointments-old/contexts/appointments-workspace.context";
import { useOwnerFormContext } from "#/client/features/owners/contexts/owner-form.context";
import { usePetFormContext } from "#/client/features/pets/contexts/pet-form.context";
import {
	mapOwnerDetailsToSnapshot,
	mapOwnerDetailsToSummary,
} from "#/client/features/pets/models/pet-form.model";
import type {
	OwnerDetailsResponse,
	OwnerListItem,
} from "#/shared/schemas/owners/owner-responses.schema";

function mapOwnerListItemToDetailsResponse(
	item: OwnerListItem,
): OwnerDetailsResponse {
	const safeTaxId =
		item.taxId && /^[0-9]{13}$/.test(item.taxId) ? item.taxId : "1100000000001";
	const juristicResidential = item.defaultAddress
		? {
				addressId: item.defaultAddress.addressId,
				isDefault: true,
				addressLine: item.defaultAddress.addressLine,
				subdistrict: item.defaultAddress.subdistrict,
				district: item.defaultAddress.district,
				province: item.defaultAddress.province,
				postalCode: item.defaultAddress.postalCode,
			}
		: {
				addressId: 1,
				isDefault: true,
				addressLine: "-",
				subdistrict: "-",
				district: "-",
				province: "-",
				postalCode: "00000",
			};
	const common = {
		ownerId: item.ownerId,
		ownerCode: item.ownerCode,
		firstName: item.firstName,
		taxId: safeTaxId,
		phoneNumber: item.phoneNumber,
		lineId: item.lineId,
		email: item.email,
		acquisitionChannel: item.acquisitionChannel,
		consents: item.consents,
		createdAt: item.createdAt,
		updatedAt: item.createdAt,
	};

	if (item.ownerType === "INDIVIDUAL") {
		return {
			...common,
			ownerType: "INDIVIDUAL",
			prefix: item.prefix,
			lastName: item.lastName,
			dateOfBirth: null,
			gender: null,
			addresses: {
				residential: null,
				billing: null,
			},
		};
	}

	return {
		...common,
		ownerType: "JURISTIC",
		prefix: item.prefix,
		lastName: null,
		dateOfBirth: null,
		gender: null,
		addresses: {
			residential: juristicResidential,
			billing: null,
		},
	};
}

export function useAppointmentClientCreationContainer() {
	const { ownerListItemsForPetDialog, registerOwnerFromDialog } =
		useAppointmentsWorkspaceContext();
	const {
		handleClientOwnerCreated,
		handleClientPetCreated,
		requestCreateOwnerFromBooking,
	} = useAppointmentsOverlaysContext();

	return {
		ownerListItemsForPetDialog,
		registerOwnerFromDialog,
		handleClientOwnerCreated,
		handleClientPetCreated,
		requestCreateOwnerFromBooking,
	};
}

export function useAppointmentOwnerModalSync() {
	const { activeOverlay, cancelClientCreationModal } =
		useAppointmentsOverlaysContext();
	const { isOpen, openCreate } = useOwnerFormContext();
	const wasOpenedRef = useRef(false);

	useEffect(() => {
		if (activeOverlay?.kind === "CREATE_OWNER") {
			if (!isOpen && !wasOpenedRef.current) {
				openCreate();
			} else if (isOpen) {
				wasOpenedRef.current = true;
			} else if (!isOpen && wasOpenedRef.current) {
				wasOpenedRef.current = false;
				cancelClientCreationModal();
			}
		} else {
			wasOpenedRef.current = false;
		}
	}, [activeOverlay, cancelClientCreationModal, isOpen, openCreate]);
}

export function useAppointmentPetModalSync() {
	const { ownerListItemsForPetDialog } = useAppointmentsWorkspaceContext();
	const { activeOverlay, cancelClientCreationModal } =
		useAppointmentsOverlaysContext();
	const { isOpen, openCreate } = usePetFormContext();
	const wasOpenedRef = useRef(false);

	useEffect(() => {
		if (activeOverlay?.kind === "CREATE_PET") {
			if (!isOpen && !wasOpenedRef.current) {
				const matchedOwner =
					activeOverlay.initialOwnerId !== null
						? ownerListItemsForPetDialog.find(
								(item) => item.ownerId === activeOverlay.initialOwnerId,
							)
						: undefined;
				if (matchedOwner) {
					const ownerDetails = mapOwnerListItemToDetailsResponse(matchedOwner);
					openCreate({
						initialOwnerSummary: mapOwnerDetailsToSummary(ownerDetails),
						initialOwnerDetail: mapOwnerDetailsToSnapshot(ownerDetails),
					});
				} else {
					openCreate();
				}
			} else if (isOpen) {
				wasOpenedRef.current = true;
			} else if (!isOpen && wasOpenedRef.current) {
				wasOpenedRef.current = false;
				cancelClientCreationModal();
			}
		} else {
			wasOpenedRef.current = false;
		}
	}, [
		activeOverlay,
		cancelClientCreationModal,
		isOpen,
		openCreate,
		ownerListItemsForPetDialog,
	]);
}
