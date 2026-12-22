import { BookOpenText, Search, SearchX, X } from "lucide-react";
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
import {
	AppInputGroup,
	AppInputGroupInput,
} from "#/client/shared/components/app-input-group";
import { AppPagination } from "#/client/shared/components/app-pagination";
import {
	AppSelectContent,
	AppSelectTrigger,
} from "#/client/shared/components/app-select";
import type { HistorySourceFilter } from "#/client/shared/helpers/clinical-vaccine-display.helper";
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
import {
	InputGroupAddon,
	InputGroupButton,
} from "#/client/shared/shadcn/components/ui/input-group";
import {
	Select,
	SelectGroup,
	SelectItem,
	SelectValue,
} from "#/client/shared/shadcn/components/ui/select";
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
				<div className="flex flex-col gap-4 sm:flex-row sm:items-center">
					<AppInputGroup className="flex-1">
						<InputGroupAddon align="inline-start">
							<Search aria-hidden="true" />
						</InputGroupAddon>
						<AppInputGroupInput
							ref={searchInputRef}
							type="search"
							value={searchQuery}
							onChange={(event) => setSearchQuery(event.target.value)}
							placeholder="ค้นหาชื่อวัคซีน ยา โรคที่ป้องกัน เลขล็อต หรือชื่อแพทย์..."
							aria-label="ค้นหาประวัติวัคซีนและป้องกันปรสิต"
						/>
						{searchQuery ? (
							<InputGroupAddon align="inline-end">
								<InputGroupButton
									size="icon-xs"
									aria-label="ล้างคำค้นหา"
									onClick={clearSearchQuery}
								>
									<X aria-hidden="true" />
								</InputGroupButton>
							</InputGroupAddon>
						) : null}
					</AppInputGroup>

					<Select
						items={HISTORY_SOURCE_OPTIONS}
						value={sourceFilter}
						onValueChange={(nextValue) => {
							if (nextValue) {
								setSourceFilter(nextValue as HistorySourceFilter);
							}
						}}
					>
						<AppSelectTrigger
							className="w-full sm:w-56"
							aria-label="กรองตามแหล่งที่มา"
						>
							<SelectValue />
						</AppSelectTrigger>
						<AppSelectContent>
							<SelectGroup>
								{HISTORY_SOURCE_OPTIONS.map((option) => (
									<SelectItem key={option.value} value={option.value}>
										{option.label}
									</SelectItem>
								))}
							</SelectGroup>
						</AppSelectContent>
					</Select>
				</div>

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
