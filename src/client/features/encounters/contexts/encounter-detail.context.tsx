import { useQuery } from "@tanstack/react-query";
import { useParams } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { createContext, useContext, useMemo } from "react";
import { getCurrentStaffQuery } from "#/client/caches/auth/queries/get-current-staff.query";
import type { MarkPetDeceasedFromEncounterMutationInput } from "#/client/caches/encounters/mutates/mark-pet-deceased-from-encounter.mutate";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";
import type { AuthenticatedStaffDto } from "#/shared/schemas/auth/auth-responses.schema";
import type { EncounterDetailTabDto } from "#/shared/schemas/encounters/encounter-enums.schema";
import type {
	CloseEncounterInput,
	ConfirmEncounterSafetyInput,
	PivotEncounterTypeInput,
	TransitionEncounterStatusInput,
} from "#/shared/schemas/encounters/encounter-inputs.schema";
import type { EncounterMutationResponse } from "#/shared/schemas/encounters/encounter-responses.schema";
import type { MergedEncounterDetailView } from "../helpers/encounter-detail-merge.helper";
import type { EncounterRbacPermissions } from "../helpers/encounter-rbac.helper";
import { getEncounterRbacPermissions } from "../helpers/encounter-rbac.helper";
import { useEncounterDetail } from "../hooks/use-encounter-detail";
import { useEncounterDetailTabs } from "../hooks/use-encounter-detail-tabs";

export interface EncounterDetailContextValue {
	readonly merged: MergedEncounterDetailView;
	readonly permissions: EncounterRbacPermissions;
	readonly currentStaff: AuthenticatedStaffDto | null;
	readonly isMobile: boolean;
	readonly activeTab: EncounterDetailTabDto;
	readonly highlightId: number | null;
	readonly setActiveTab: (nextTab: EncounterDetailTabDto) => void;
	readonly transitionStatus: (
		input: TransitionEncounterStatusInput,
	) => Promise<EncounterMutationResponse>;
	readonly isTransitioningStatus: boolean;
	readonly pivotType: (
		input: PivotEncounterTypeInput,
	) => Promise<EncounterMutationResponse>;
	readonly isPivotingType: boolean;
	readonly confirmSafety: (
		input: ConfirmEncounterSafetyInput,
	) => Promise<EncounterMutationResponse>;
	readonly isConfirmingSafety: boolean;
	readonly closeEncounter: (
		input: CloseEncounterInput,
	) => Promise<EncounterMutationResponse>;
	readonly isClosingEncounter: boolean;
	readonly markPetDeceased: (
		input: MarkPetDeceasedFromEncounterMutationInput,
	) => Promise<EncounterMutationResponse>;
	readonly isMarkingPetDeceased: boolean;
}

const EncounterDetailContext =
	createContext<EncounterDetailContextValue | null>(null);

export interface EncounterDetailProviderProps {
	readonly children: ReactNode;
}

export function EncounterDetailProvider({
	children,
}: EncounterDetailProviderProps) {
	const params = useParams({ strict: false });
	const rawEncounterId = Number(params.encounterId);
	const encounterId =
		Number.isInteger(rawEncounterId) && rawEncounterId > 0 ? rawEncounterId : 1;

	const isMobile = useIsMobile();
	const currentStaffQuery = useQuery(getCurrentStaffQuery());
	const currentStaff = currentStaffQuery.data ?? null;

	const permissions = useMemo(
		() => getEncounterRbacPermissions(currentStaff?.role),
		[currentStaff?.role],
	);

	const detailState = useEncounterDetail(encounterId);
	const { activeTab, highlightId, setActiveTab } = useEncounterDetailTabs();

	const value = useMemo<EncounterDetailContextValue>(
		() => ({
			...detailState,
			permissions,
			currentStaff,
			isMobile,
			activeTab,
			highlightId,
			setActiveTab,
		}),
		[
			activeTab,
			currentStaff,
			detailState,
			highlightId,
			isMobile,
			permissions,
			setActiveTab,
		],
	);

	return (
		<EncounterDetailContext.Provider value={value}>
			{children}
		</EncounterDetailContext.Provider>
	);
}

export function useEncounterDetailContext(): EncounterDetailContextValue {
	const context = useContext(EncounterDetailContext);
	if (!context) {
		throw new Error(
			"useEncounterDetailContext must be used inside EncounterDetailProvider",
		);
	}
	return context;
}
