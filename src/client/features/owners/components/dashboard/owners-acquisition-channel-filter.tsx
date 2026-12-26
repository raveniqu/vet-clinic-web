import {
	ACQUISITION_CHANNEL_FILTER_ITEMS,
	useOwnersAcquisitionChannelFilter,
} from "#/client/features/owners/hooks/use-owners-acquisition-channel-filter";
import { AppSearchFilterMenu } from "#/client/shared/components/app-search-input";

export function OwnersAcquisitionChannelFilter() {
	const { selectedAcquisitionChannel, handleAcquisitionChannelChange } =
		useOwnersAcquisitionChannelFilter();

	return (
		<AppSearchFilterMenu
			value={selectedAcquisitionChannel}
			defaultValue="ALL"
			options={ACQUISITION_CHANNEL_FILTER_ITEMS}
			menuLabel="ช่องทางที่รู้จักคลินิก"
			ariaLabel="กรองตามช่องทางที่รู้จักคลินิก"
			onValueChange={handleAcquisitionChannelChange}
		/>
	);
}
