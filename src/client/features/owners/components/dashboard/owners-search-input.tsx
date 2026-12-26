import { useOwnersSearchInput } from "#/client/features/owners/hooks/use-owners-search-input";
import { AppSearchInput } from "#/client/shared/components/app-search-input";
import { OwnersAcquisitionChannelFilter } from "./owners-acquisition-channel-filter";

export function OwnersSearchInput() {
	const {
		inputRef,
		searchInput,
		handleSearchChange,
		hasSearchTerm,
		clearSearch,
	} = useOwnersSearchInput();

	return (
		<AppSearchInput
			inputRef={inputRef}
			value={searchInput}
			placeholder="รหัสลูกค้า, ชื่อ, เบอร์โทร หรือเลขผู้เสียภาษี 13 หลัก..."
			ariaLabel="ค้นหาเจ้าของสัตว์เลี้ยง"
			hasSearchTerm={hasSearchTerm}
			onChange={handleSearchChange}
			onClear={clearSearch}
			endAddon={<OwnersAcquisitionChannelFilter />}
		/>
	);
}
