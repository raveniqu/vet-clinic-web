import { Search, X } from "lucide-react";
import { usePetsSearchInput } from "#/client/features/pets/hooks/use-pets-search-input";
import {
	AppInputGroup,
	AppInputGroupInput,
} from "#/client/shared/components/app-input-group";
import {
	InputGroupAddon,
	InputGroupButton,
} from "#/client/shared/shadcn/components/ui/input-group";

export function PetSearchInput() {
	const {
		inputRef,
		searchInput,
		handleSearchChange,
		hasSearchTerm,
		clearSearch,
	} = usePetsSearchInput();

	return (
		<AppInputGroup className="w-full">
			<AppInputGroupInput
				ref={inputRef}
				value={searchInput}
				onChange={handleSearchChange}
				placeholder="ชื่อสัตว์เลี้ยง หรือรหัสสัตว์เลี้ยง (PET-...)..."
				aria-label="ค้นหาสัตว์เลี้ยง"
			/>
			<InputGroupAddon>
				<Search className="size-4 text-muted-foreground" aria-hidden="true" />
			</InputGroupAddon>
			{hasSearchTerm ? (
				<InputGroupAddon align="inline-end">
					<InputGroupButton
						type="button"
						size="icon-sm"
						variant="ghost"
						aria-label="ล้างคำค้นหา"
						onClick={clearSearch}
					>
						<X aria-hidden="true" />
					</InputGroupButton>
				</InputGroupAddon>
			) : null}
		</AppInputGroup>
	);
}
