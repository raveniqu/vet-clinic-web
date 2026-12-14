import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { useParams } from "@tanstack/react-router";
import type { ReactNode } from "react";
import {
	createContext,
	useCallback,
	useContext,
	useMemo,
	useState,
} from "react";
import { useUpdatePetStatusMutation } from "#/client/caches/pets/mutates/update-pet-status.mutate";
import { getPetByIdQuery } from "#/client/caches/pets/queries/get-pet-by-id.query";
import { getPetWeightsQuery } from "#/client/caches/pets/queries/get-pet-weights.query";
import { buildPetGeneralInfoLabels } from "#/client/features/pets/helpers/pet-general-info.helper";
import { useClipboardCopy } from "#/client/shared/hooks/use-clipboard-copy";
import { toast } from "#/client/shared/shadcn/components/ui/toast";
import type { PetStatusDto } from "#/shared/schemas/pets/pet-enums.schema";
import type {
	PetDetailResponse,
	PetWeightItemDto,
} from "#/shared/schemas/pets/pet-responses.schema";
import { usePetDeleteContext } from "./pet-delete.context";

export type CopyFieldKey =
	| "petCode"
	| "microchipNumber"
	| "ownerCode"
	| "ownerPhone"
	| "ownerLineId";

export interface PetGeneralInfoContextValue {
	petId: string;
	numericPetId: number;
	pet: PetDetailResponse;
	weights: readonly PetWeightItemDto[];
	isLoadingWeights: boolean;
	isWeightsError: boolean;
	isDeceased: boolean;
	isLost: boolean;
	hasTemperamentCaution: boolean;
	isHighTemperamentRisk: boolean;
	sexLabel: string;
	reproductiveLabel: string;
	speciesDisplayLabel: string;
	breedDisplayLabel: string;
	statusLabel: string;
	statusShortLabel: string;
	temperamentLabel: string;
	temperamentGuidance: string;
	ageLabel: string;
	formattedDobLabel: string;
	formattedMicrochip: string | null;
	initialWeightLabel: string;
	currentWeightLabel: string;
	formattedCreatedAt: string;
	formattedUpdatedAt: string;
	ownerDisplayName: string;
	ownerTypeLabel: string;
	ownerPrefixLabel: string;
	formattedOwnerPhone: string;
	ownerFullAddress: string | null;
	copiedField: CopyFieldKey | null;
	copyField: (key: CopyFieldKey, rawValue: string, fieldLabel: string) => void;
	isStatusDialogOpen: boolean;
	isUpdatingStatus: boolean;
	openStatusDialog: () => void;
	closeStatusDialog: () => void;
	changePetStatus: (nextStatus: PetStatusDto) => Promise<void>;
	onDeletePet: () => void;
}

const PetGeneralInfoContext = createContext<PetGeneralInfoContextValue | null>(
	null,
);

const COPY_RESET_MS = 1800;

export function PetGeneralInfoProvider({ children }: { children: ReactNode }) {
	const { petId } = useParams({ from: "/_private/pets/$petId" });
	const numericPetId = Number(petId);
	const { requestDelete } = usePetDeleteContext();

	const { data: pet } = useSuspenseQuery(getPetByIdQuery(numericPetId));
	const weightsQuery = useQuery(getPetWeightsQuery(numericPetId));
	const updateStatusMutation = useUpdatePetStatusMutation();

	const { copiedKey: copiedField, copyValue } =
		useClipboardCopy<CopyFieldKey>(COPY_RESET_MS);
	const [isStatusDialogOpen, setIsStatusDialogOpen] = useState(false);

	const copyField = useCallback(
		async (key: CopyFieldKey, rawValue: string, fieldLabel: string) => {
			const cleanValue = rawValue.trim();
			if (!cleanValue) return;

			if (!navigator.clipboard?.writeText) {
				toast.add({
					title: "เบราว์เซอร์ไม่รองรับการคัดลอกอัตโนมัติ",
					description: `กรุณาคัดลอก${fieldLabel}: ${cleanValue} ด้วยตนเอง`,
					type: "warning",
				});
				return;
			}

			try {
				await copyValue(key, cleanValue);
				toast.add({
					title: `คัดลอก${fieldLabel}แล้ว`,
					description: cleanValue,
					type: "success",
				});
			} catch {
				toast.add({
					title: `ไม่สามารถคัดลอก${fieldLabel}ได้`,
					description: `กรุณาคัดลอกค่า ${cleanValue} ด้วยตนเอง`,
					type: "error",
				});
			}
		},
		[copyValue],
	);

	const onDeletePet = useCallback(() => {
		requestDelete({
			petId: pet.petId,
			petName: pet.petName,
			petCode: pet.petCode,
			redirectToList: true,
		});
	}, [pet.petCode, pet.petId, pet.petName, requestDelete]);

	const openStatusDialog = useCallback(() => {
		setIsStatusDialogOpen(true);
	}, []);

	const closeStatusDialog = useCallback(() => {
		if (updateStatusMutation.isPending) return;
		setIsStatusDialogOpen(false);
	}, [updateStatusMutation.isPending]);

	const changePetStatus = useCallback(
		async (nextStatus: PetStatusDto) => {
			try {
				await updateStatusMutation.mutateAsync({
					petId: pet.petId,
					status: nextStatus,
				});
				setIsStatusDialogOpen(false);
			} catch {
				// Error toast is centrally handled by MutationCache in client/caches/global.ts
			}
		},
		[pet.petId, updateStatusMutation],
	);

	const weights = weightsQuery.data?.weights ?? [];
	const labels = useMemo(() => buildPetGeneralInfoLabels(pet), [pet]);

	const value = useMemo<PetGeneralInfoContextValue>(
		() => ({
			petId,
			numericPetId,
			pet,
			weights,
			isLoadingWeights: weightsQuery.isPending,
			isWeightsError: weightsQuery.isError,
			...labels,
			copiedField,
			copyField,
			isStatusDialogOpen,
			isUpdatingStatus: updateStatusMutation.isPending,
			openStatusDialog,
			closeStatusDialog,
			changePetStatus,
			onDeletePet,
		}),
		[
			petId,
			numericPetId,
			pet,
			weights,
			weightsQuery.isPending,
			weightsQuery.isError,
			labels,
			copiedField,
			copyField,
			isStatusDialogOpen,
			updateStatusMutation.isPending,
			openStatusDialog,
			closeStatusDialog,
			changePetStatus,
			onDeletePet,
		],
	);

	return (
		<PetGeneralInfoContext.Provider value={value}>
			{children}
		</PetGeneralInfoContext.Provider>
	);
}

export function usePetGeneralInfoContext(): PetGeneralInfoContextValue {
	const context = useContext(PetGeneralInfoContext);
	if (!context) {
		throw new Error(
			"usePetGeneralInfoContext must be used inside <PetGeneralInfoProvider>",
		);
	}
	return context;
}
