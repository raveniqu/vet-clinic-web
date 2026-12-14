import { useCallback } from "react";
import type { AcquisitionChannelDto } from "#/shared/schemas/owners/owner-enums.schema";
import { acquisitionChannelSchema } from "#/shared/schemas/owners/owner-enums.schema";
import { ACQUISITION_CHANNEL_SELECT_ITEMS } from "../models/owner-form.model";
import { useOwnersSearch } from "./use-owners-search";

export const ACQUISITION_CHANNEL_FILTER_ITEMS: readonly {
	value: AcquisitionChannelDto | "ALL";
	label: string;
}[] = [
	{ value: "ALL", label: "ทุกช่องทางที่รู้จัก" },
	...ACQUISITION_CHANNEL_SELECT_ITEMS,
];

export function useOwnersAcquisitionChannelFilter() {
	const { apiSearch, updateSearch } = useOwnersSearch();

	const selectedAcquisitionChannel = apiSearch.acquisitionChannel ?? "ALL";

	const handleAcquisitionChannelChange = useCallback(
		(value: string | null) => {
			if (!value || value === "ALL") {
				if (apiSearch.acquisitionChannel !== undefined) {
					updateSearch({ acquisitionChannel: undefined, page: 1 });
				}
				return;
			}

			const parsed = acquisitionChannelSchema.safeParse(value);
			if (parsed.success && parsed.data !== apiSearch.acquisitionChannel) {
				updateSearch({ acquisitionChannel: parsed.data, page: 1 });
			}
		},
		[apiSearch.acquisitionChannel, updateSearch],
	);

	return {
		selectedAcquisitionChannel,
		handleAcquisitionChannelChange,
	};
}
