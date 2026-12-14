import { usePetsSearchInput } from "#/client/features/pets/hooks/use-pets-search-input";
import { AppSearchInput } from "#/client/shared/components/app-search-input";

export function PetSearchInput() {
	const {
		inputRef,
		searchInput,
		handleSearchChange,
		hasSearchTerm,
		clearSearch,
	} = usePetsSearchInput();

	return (
		<AppSearchInput
			inputRef={inputRef}
			value={searchInput}
			placeholder="ชื่อสัตว์เลี้ยง หรือรหัสสัตว์เลี้ยง (PET-...)..."
			ariaLabel="ค้นหาสัตว์เลี้ยง"
			hasSearchTerm={hasSearchTerm}
			onChange={handleSearchChange}
			onClear={clearSearch}
		/>
	);
}
