import { Search, X } from "lucide-react";
import { useQueueToolbar } from "#/client/features/queue/hooks/use-queue-toolbar";
import {
	AppInputGroup,
	AppInputGroupInput,
} from "#/client/shared/components/app-input-group";
import {
	InputGroupAddon,
	InputGroupButton,
} from "#/client/shared/shadcn/components/ui/input-group";

export function QueueSearchInput() {
	const {
		searchInputRef,
		searchQuery,
		hasSearchQuery,
		handleSearchChange,
		clearSearch,
	} = useQueueToolbar();

	return (
		<AppInputGroup className="w-full flex-1">
			<AppInputGroupInput
				ref={searchInputRef}
				type="search"
				value={searchQuery}
				onChange={handleSearchChange}
				placeholder="ค้นหาเลขคิว Q-..., ชื่อสัตว์, ชื่อเจ้าของ หรืออาการ..."
				aria-label="ค้นหาคิวตรวจวันนี้"
			/>
			<InputGroupAddon>
				<Search
					className="size-3.5 text-muted-foreground sm:size-4"
					aria-hidden="true"
				/>
			</InputGroupAddon>
			{hasSearchQuery ? (
				<InputGroupAddon align="inline-end">
					<InputGroupButton
						type="button"
						size="icon-xs"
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
