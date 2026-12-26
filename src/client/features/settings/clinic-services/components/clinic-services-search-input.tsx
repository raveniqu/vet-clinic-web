import { Dot, RotateCcw, Search } from "lucide-react";
import { InfoBadge } from "#/client/shared/components/app-badge";
import {
	AppCard,
	AppCardAction,
	AppCardContent,
	AppCardDescription,
	AppCardHeader,
	AppCardTitle,
} from "#/client/shared/components/app-card";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import {
	AppSearchFilterMenu,
	AppSearchInput,
} from "#/client/shared/components/app-search-input";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { useClinicServicesListItems } from "../hooks/use-clinic-services-list-items";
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

	const { totalActiveCategoriesCount, totalCatalogsCount } =
		useClinicServicesListItems();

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
				<AppCardAction>
					{hasActiveFilters && (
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
					)}
					<InfoBadge className="flex min-h-6 items-center">
						<span>{totalActiveCategoriesCount} หมวด</span>
						<Dot />
						<span>{totalCatalogsCount} บริการ</span>
					</InfoBadge>
				</AppCardAction>
			</AppCardHeader>

			<AppCardContent>
				<AppSearchInput
					inputRef={inputRef}
					value={searchQuery}
					onChange={handleSearchChange}
					onClear={handleClearSearch}
					hasSearchTerm={hasSearchTerm}
					placeholder="ค้นหาชื่อบริการ หรือหมวดหมู่ (เช่น วัคซีน, ทำฟัน)..."
					ariaLabel="ค้นหาบริการและหมวดหมู่คลินิก"
					clearAriaLabel="ล้างคำค้นหา"
					endAddon={
						<AppSearchFilterMenu
							value={statusFilter}
							defaultValue="ALL"
							options={statusFilterOptions}
							menuLabel="สถานะบริการ"
							ariaLabel="กรองตามสถานะบริการ"
							onValueChange={handleStatusFilterChange}
						/>
					}
				/>
			</AppCardContent>
		</AppCard>
	);
}
