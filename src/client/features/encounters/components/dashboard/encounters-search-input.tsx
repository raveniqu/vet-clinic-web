import { AppSearchInput } from "#/client/shared/components/app-search-input";
import { useEncountersSearchInput } from "../../hooks/use-encounters-search-input";

export function EncountersSearchInput() {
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
		/>
	);
}
