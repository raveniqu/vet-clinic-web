import { RotateCcw, Search } from "lucide-react";
import {
	AppCard,
	AppCardAction,
	AppCardContent,
	AppCardDescription,
	AppCardHeader,
	AppCardTitle,
} from "#/client/shared/components/app-card";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { AppSearchInput } from "#/client/shared/components/app-search-input";
import {
	AppSelectContent,
	AppSelectTrigger,
} from "#/client/shared/components/app-select";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Select,
	SelectGroup,
	SelectItem,
	SelectValue,
} from "#/client/shared/shadcn/components/ui/select";
import { useClinicServicesSearchInput } from "../hooks/use-clinic-services-search-input";

export function ClinicServicesSearchInput() {
	const {
		inputRef,
		searchQuery,
		statusFilter,
		hasSearchTerm,
		hasActiveFilters,
		statusFilterOptions,
		handleSearchChange,
		handleClearSearch,
		handleStatusFilterChange,
		handleResetAllFilters,
	} = useClinicServicesSearchInput();

	return (
		<AppCard className="h-fit w-full shrink-0">
			<AppCardHeader>
				<AppCardTitle>
					<Search className="size-4 shrink-0 text-primary" aria-hidden="true" />
					<span>ค้นหาและกรองบริการ</span>
				</AppCardTitle>
				<AppCardDescription>
					ค้นหาชื่อบริการหรือหมวดหมู่ที่ต้องการจัดการ
				</AppCardDescription>
				{hasActiveFilters && (
					<AppCardAction>
						<Button
							type="button"
							variant="ghost"
							size="xs"
							onClick={handleResetAllFilters}
							className={BUTTON_TRANSLUCENT_HOVER}
						>
							<RotateCcw data-icon="inline-start" aria-hidden="true" />
							<span>ล้างตัวกรอง</span>
						</Button>
					</AppCardAction>
				)}
			</AppCardHeader>

			<AppCardContent className="flex-col gap-2 sm:flex-row sm:items-center">
				<AppSearchInput
					inputRef={inputRef}
					value={searchQuery}
					onChange={handleSearchChange}
					onClear={handleClearSearch}
					hasSearchTerm={hasSearchTerm}
					placeholder="ค้นหาชื่อบริการ หรือหมวดหมู่ (เช่น วัคซีน, ทำฟัน)..."
					ariaLabel="ค้นหาบริการและหมวดหมู่คลินิก"
					clearAriaLabel="ล้างคำค้นหา"
				/>

				<Select
					value={statusFilter}
					items={statusFilterOptions}
					onValueChange={handleStatusFilterChange}
				>
					<AppSelectTrigger
						aria-label="กรองตามสถานะบริการ"
						className="w-full gap-2 text-sm *:data-[slot=select-value]:gap-2 sm:w-fit sm:shrink-0"
					>
						<SelectValue />
					</AppSelectTrigger>
					<AppSelectContent className="w-fit">
						<SelectGroup>
							{statusFilterOptions.map((item) => (
								<SelectItem
									key={item.value}
									value={item.value}
									className="gap-2 text-sm"
								>
									{item.label}
								</SelectItem>
							))}
						</SelectGroup>
					</AppSelectContent>
				</Select>
			</AppCardContent>
		</AppCard>
	);
}
