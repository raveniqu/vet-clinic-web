import { useQuery } from "@tanstack/react-query";
import { useCallback } from "react";
import { getOwnersQuery } from "#/client/caches/owners/queries/get-owners.query";
import { OWNER_TYPE_LABEL_MAP } from "#/client/shared/helpers/owner-display.helper";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";
import type { OwnerTypeDto } from "#/shared/schemas/owners.schema";
import { useOwnersSearch } from "./use-owners-search";

export function useOwnersTotalCustomers() {
	const isMobile = useIsMobile();
	const { apiSearch, updateSearch } = useOwnersSearch();

	const individualQuery = useQuery({
		...getOwnersQuery({
			page: 1,
			limit: 1,
			ownerType: "INDIVIDUAL",
			sort: "created_at:desc",
		}),
		staleTime: 60_000,
	});

	const juristicQuery = useQuery({
		...getOwnersQuery({
			page: 1,
			limit: 1,
			ownerType: "JURISTIC",
			sort: "created_at:desc",
		}),
		staleTime: 60_000,
	});

	const individualCount = individualQuery.data?.totalItems ?? null;
	const juristicCount = juristicQuery.data?.totalItems ?? null;
	const totalOwnersCount =
		individualCount !== null && juristicCount !== null
			? individualCount + juristicCount
			: null;

	const activeOwnerType = isMobile ? null : (apiSearch.ownerType ?? null);
	const activeOwnerTypeLabel = activeOwnerType
		? OWNER_TYPE_LABEL_MAP[activeOwnerType]
		: null;

	const toggleOwnerType = useCallback(
		(ownerType: OwnerTypeDto) => {
			updateSearch({
				ownerType: apiSearch.ownerType === ownerType ? undefined : ownerType,
				page: 1,
			});
		},
		[apiSearch.ownerType, updateSearch],
	);

	const handleToggleIndividual = useCallback(() => {
		toggleOwnerType("INDIVIDUAL");
	}, [toggleOwnerType]);

	const handleToggleJuristic = useCallback(() => {
		toggleOwnerType("JURISTIC");
	}, [toggleOwnerType]);

	const handleClearOwnerType = useCallback(() => {
		updateSearch({
			ownerType: undefined,
			page: 1,
		});
	}, [updateSearch]);

	const { isError: isIndividualError, refetch: refetchIndividual } =
		individualQuery;
	const { isError: isJuristicError, refetch: refetchJuristic } = juristicQuery;

	const handleRetry = useCallback(() => {
		void Promise.all([
			isIndividualError ? refetchIndividual() : Promise.resolve(),
			isJuristicError ? refetchJuristic() : Promise.resolve(),
		]);
	}, [isIndividualError, isJuristicError, refetchIndividual, refetchJuristic]);

	return {
		isMobile,
		totalOwnersCount,
		individualCount,
		juristicCount,
		isPending: individualQuery.isPending || juristicQuery.isPending,
		isError: isIndividualError || isJuristicError,
		activeOwnerType,
		activeOwnerTypeLabel,
		isIndividualSelected: activeOwnerType === "INDIVIDUAL",
		isJuristicSelected: activeOwnerType === "JURISTIC",
		handleToggleIndividual,
		handleToggleJuristic,
		handleClearOwnerType,
		handleRetry,
	};
}
