import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { useParams } from "@tanstack/react-router";
import type { ReactNode } from "react";
import {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import { useUpdatePetStatusMutation } from "#/client/caches/pets/mutates/update-pet-status.mutate";
import { getPetByIdQuery } from "#/client/caches/pets/queries/get-pet-by-id.query";
import { getPetWeightsQuery } from "#/client/caches/pets/queries/get-pet-weights.query";
import {
	formatFullAddress,
	getOwnerDisplayName,
	OWNER_TYPE_LABEL_MAP,
	PREFIX_LABEL_MAP,
} from "#/client/features/owners/models/owners-table.model";
import {
	formatPetSexLabel,
	formatPetStatusLabel,
	formatPetStatusShortLabel,
	formatReproductiveStatusLabel,
	formatSpeciesDisplayLabel,
	formatTemperamentGuidance,
	formatTemperamentLabel,
} from "#/client/features/pets/models/pet-display.model";
import { formatMicrochipNumber } from "#/client/features/pets/models/pet-form.model";
import {
	formatPetAge,
	formatPhoneNumber,
	formatThaiLongDate,
} from "#/client/shared/helpers/formatters";
import { toast } from "#/client/shared/shadcn/components/ui/toast";
import type {
	PetDetailResponse,
	PetStatusDto,
	PetWeightItemDto,
} from "#/shared/schemas/pets.schema";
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

	const [copiedField, setCopiedField] = useState<CopyFieldKey | null>(null);
	const [isStatusDialogOpen, setIsStatusDialogOpen] = useState(false);
	const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

	useEffect(() => {
		return () => {
			if (copyTimerRef.current) {
				clearTimeout(copyTimerRef.current);
			}
		};
	}, []);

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
				await navigator.clipboard.writeText(cleanValue);
				setCopiedField(key);
				if (copyTimerRef.current) {
					clearTimeout(copyTimerRef.current);
				}
				copyTimerRef.current = setTimeout(() => {
					setCopiedField(null);
				}, COPY_RESET_MS);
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
		[],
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

	const value = useMemo<PetGeneralInfoContextValue>(() => {
		const isDeceased = pet.status === "DECEASED";
		const isLost = pet.status === "LOST";
		const hasTemperamentCaution = pet.temperament !== "DOCILE";
		const isHighTemperamentRisk =
			pet.temperament === "AGGRESSIVE" || pet.temperament === "NEEDS_MUZZLE";

		const ageLabel = pet.dateOfBirth
			? formatPetAge(pet.dateOfBirth, pet.isEstimatedDateOfBirth, "ไม่ทราบอายุ")
			: "ไม่ทราบอายุ";

		const formattedDobLabel = pet.dateOfBirth
			? formatThaiLongDate(pet.dateOfBirth, "ไม่ทราบวันเกิด")
			: "ไม่ทราบวันเกิด";

		const formattedMicrochip = pet.microchipNumber
			? formatMicrochipNumber(pet.microchipNumber)
			: null;

		const initialWeightLabel =
			pet.registrationWeightKg !== null
				? `${pet.registrationWeightKg.toLocaleString("th-TH", {
						minimumFractionDigits: 1,
						maximumFractionDigits: 3,
					})} กก.`
				: "—";

		const currentWeightLabel =
			pet.latestWeightKg !== null
				? `${pet.latestWeightKg} kg`
				: pet.registrationWeightKg !== null
					? `${pet.registrationWeightKg} kg`
					: "ไม่ระบุน้ำหนัก";

		const ownerDisplayName = getOwnerDisplayName({
			ownerType: pet.owner.ownerType,
			prefix: pet.owner.prefix,
			firstName: pet.owner.firstName,
			lastName: pet.owner.lastName,
		});

		const ownerFullAddress = pet.owner.residentialAddress
			? formatFullAddress(pet.owner.residentialAddress)
			: null;

		return {
			petId,
			numericPetId,
			pet,
			weights,
			isLoadingWeights: weightsQuery.isPending,
			isWeightsError: weightsQuery.isError,
			isDeceased,
			isLost,
			hasTemperamentCaution,
			isHighTemperamentRisk,
			sexLabel: formatPetSexLabel(pet.sex),
			reproductiveLabel: formatReproductiveStatusLabel(pet.reproductiveStatus),
			speciesDisplayLabel: formatSpeciesDisplayLabel(pet.speciesCode),
			breedDisplayLabel: pet.breedCode ?? "ไม่ระบุ",
			statusLabel: formatPetStatusLabel(pet.status),
			statusShortLabel: formatPetStatusShortLabel(pet.status),
			temperamentLabel: formatTemperamentLabel(pet.temperament),
			temperamentGuidance: formatTemperamentGuidance(pet.temperament),
			ageLabel,
			formattedDobLabel,
			formattedMicrochip,
			initialWeightLabel,
			currentWeightLabel,
			formattedCreatedAt: formatThaiLongDate(pet.createdAt, "—"),
			formattedUpdatedAt: formatThaiLongDate(pet.updatedAt, "—"),
			ownerDisplayName,
			ownerTypeLabel: OWNER_TYPE_LABEL_MAP[pet.owner.ownerType],
			ownerPrefixLabel: PREFIX_LABEL_MAP[pet.owner.prefix],
			formattedOwnerPhone: formatPhoneNumber(pet.owner.phoneNumber),
			ownerFullAddress,
			copiedField,
			copyField,
			isStatusDialogOpen,
			isUpdatingStatus: updateStatusMutation.isPending,
			openStatusDialog,
			closeStatusDialog,
			changePetStatus,
			onDeletePet,
		};
	}, [
		petId,
		numericPetId,
		pet,
		weights,
		weightsQuery.isPending,
		weightsQuery.isError,
		copiedField,
		copyField,
		isStatusDialogOpen,
		updateStatusMutation.isPending,
		openStatusDialog,
		closeStatusDialog,
		changePetStatus,
		onDeletePet,
	]);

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
