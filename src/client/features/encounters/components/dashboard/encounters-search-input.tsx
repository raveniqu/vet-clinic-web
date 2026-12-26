import { useEncountersSearchInput } from "#/client/features/encounters/hooks/use-encounters-search-input";
import { AppSearchInput } from "#/client/shared/components/app-search-input";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";
import { EncountersMobileFilterPopover } from "./encounters-mobile-filter-popover";

export function EncountersSearchInput() {
	const isMobile = useIsMobile();
	const {
		inputRef,
		searchInput,
		handleSearchChange,
		hasSearchTerm,
		clearSearch,
	} = useEncountersSearchInput();

	return (
		<AppSearchInput
			inputRef={inputRef}
			value={searchInput}
			placeholder="ค้นหาเลขเคส / ชื่อสัตว์ / ชื่อเจ้าของ / เบอร์โทร..."
			ariaLabel="ค้นหารายการเคสตรวจรักษา"
			hasSearchTerm={hasSearchTerm}
			onChange={handleSearchChange}
			onClear={clearSearch}
			endAddon={isMobile ? <EncountersMobileFilterPopover /> : undefined}
		/>
	);
}
