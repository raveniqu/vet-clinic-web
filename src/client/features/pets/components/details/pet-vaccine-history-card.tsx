import { BookOpenText, SearchX, X } from "lucide-react";
import { usePetVaccineBookContext } from "#/client/features/pets/contexts/pet-vaccine-book.context";
import { GhostBadge } from "#/client/shared/components/app-badge";
import {
	AppCard,
	AppCardAction,
	AppCardContent,
	AppCardFooter,
	AppCardFooterDescription,
	AppCardHeader,
	AppCardTitle,
} from "#/client/shared/components/app-card";
import { AppPagination } from "#/client/shared/components/app-pagination";
import {
	AppSearchFilterMenu,
	AppSearchInput,
} from "#/client/shared/components/app-search-input";
import { HISTORY_SOURCE_OPTIONS } from "#/client/shared/helpers/clinical-vaccine-display.helper";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "#/client/shared/shadcn/components/ui/empty";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";
import { PetVaccineHistoryMobileList } from "./pet-vaccine-history-mobile-list";
import { PetVaccineHistoryTable } from "./pet-vaccine-history-table";

export function PetVaccineHistoryCard() {
	const isMobile = useIsMobile();
	const {
		searchQuery,
		searchInputRef,
		setSearchQuery,
		clearSearchQuery,
		sourceFilter,
		setSourceFilter,
		hasActiveHistoryFilter,
		activeFilterCount,
		clearAllFilters,
		totalHistoryCount,
		filteredHistoryCount,
		paginatedHistory,
		currentPage,
		totalPages,
		canGoPrevious,
		canGoNext,
		goToPage,
		goToPreviousPage,
		goToNextPage,
	} = usePetVaccineBookContext();

	return (
		<AppCard>
			<AppCardHeader>
				<AppCardTitle>
					<BookOpenText className="size-4 text-primary" aria-hidden="true" />
					<span>ประวัติการรับวัคซีนและป้องกันปรสิต</span>
				</AppCardTitle>
				<AppCardAction>
					<GhostBadge className="tabular-nums">
						{filteredHistoryCount === totalHistoryCount
							? `${totalHistoryCount} รายการ`
							: `${filteredHistoryCount} จาก ${totalHistoryCount} รายการ`}
					</GhostBadge>
				</AppCardAction>
			</AppCardHeader>

			<AppCardContent className="gap-4">
				<AppSearchInput
					inputRef={searchInputRef}
					value={searchQuery}
					onChange={(event) => setSearchQuery(event.target.value)}
					onClear={clearSearchQuery}
					hasSearchTerm={searchQuery.trim().length > 0}
					placeholder="ค้นหาชื่อวัคซีน ยา โรคที่ป้องกัน เลขล็อต หรือชื่อแพทย์..."
					ariaLabel="ค้นหาประวัติวัคซีนและป้องกันปรสิต"
					endAddon={
						<AppSearchFilterMenu
							value={sourceFilter}
							defaultValue="ALL"
							options={HISTORY_SOURCE_OPTIONS}
							menuLabel="แหล่งที่มา"
							ariaLabel="กรองตามแหล่งที่มา"
							onValueChange={setSourceFilter}
						/>
					}
				/>

				{hasActiveHistoryFilter ? (
					<div className="flex flex-wrap items-center justify-between gap-2">
						<Badge variant="secondary" className="gap-2 tabular-nums">
							<span>ตัวกรองที่ใช้งาน ({activeFilterCount})</span>
							<span className="text-muted-foreground">
								· พบ {filteredHistoryCount} จาก {totalHistoryCount} รายการ
							</span>
						</Badge>
						<Button
							type="button"
							variant="ghost"
							size="sm"
							onClick={clearAllFilters}
						>
							<X data-icon="inline-start" aria-hidden="true" />
							<span>ล้างตัวกรองทั้งหมด</span>
						</Button>
					</div>
				) : null}

				{paginatedHistory.length === 0 ? (
					<Empty className="py-10">
						<EmptyHeader>
							<EmptyMedia variant="icon">
								<SearchX aria-hidden="true" />
							</EmptyMedia>
							<EmptyTitle>ไม่พบประวัติที่ตรงกับเงื่อนไขการค้นหา</EmptyTitle>
							<EmptyDescription className="leading-relaxed">
								ลองเปลี่ยนหมวดหมู่ แหล่งที่มา หรือล้างตัวกรองเพื่อแสดงประวัติทั้งหมด
							</EmptyDescription>
						</EmptyHeader>
						{hasActiveHistoryFilter ? (
							<EmptyContent>
								<Button
									type="button"
									variant="outline"
									size="sm"
									onClick={clearAllFilters}
								>
									ล้างตัวกรองทั้งหมด
								</Button>
							</EmptyContent>
						) : null}
					</Empty>
				) : isMobile ? (
					<PetVaccineHistoryMobileList />
				) : (
					<PetVaccineHistoryTable />
				)}
			</AppCardContent>

			{filteredHistoryCount > 0 ? (
				<AppCardFooter className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
					<AppCardFooterDescription className="tabular-nums">
						หน้า {currentPage} จาก {totalPages} · แสดง {paginatedHistory.length}{" "}
						จากทั้งหมด {filteredHistoryCount} รายการ
					</AppCardFooterDescription>
					{totalPages > 1 ? (
						<AppPagination
							currentPage={currentPage}
							totalPages={totalPages}
							canGoPrevious={canGoPrevious}
							canGoNext={canGoNext}
							goToPage={goToPage}
							goToPreviousPage={goToPreviousPage}
							goToNextPage={goToNextPage}
						/>
					) : null}
				</AppCardFooter>
			) : null}
		</AppCard>
	);
}
