import { Search, X } from "lucide-react";
import { useAppointmentsListToolbar } from "#/client/features/appointments/hooks/use-appointments-list-toolbar";
import {
	AppInputGroup,
	AppInputGroupInput,
} from "#/client/shared/components/app-input-group";
import {
	InputGroupAddon,
	InputGroupButton,
} from "#/client/shared/shadcn/components/ui/input-group";

export function AppointmentsListSearchInput() {
	const {
		inputRef,
		searchQuery,
		hasSearchTerm,
		handleSearchChange,
		clearSearch,
	} = useAppointmentsListToolbar();

	return (
		<AppInputGroup className="w-full min-w-0 flex-1">
			<AppInputGroupInput
				ref={inputRef}
				value={searchQuery}
				onChange={handleSearchChange}
				placeholder="ค้นหาเลขที่นัด APT-..., ชื่อสัตว์, PET-..., เจ้าของ, เบอร์โทร..."
				aria-label="ค้นหารายการนัดหมาย"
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
