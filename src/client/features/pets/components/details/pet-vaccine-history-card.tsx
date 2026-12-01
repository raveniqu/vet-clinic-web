import {
	BookOpenText,
	CheckCircle2,
	ChevronRight,
	FileCheck2,
	HelpCircle,
	Paperclip,
	Search,
	SearchX,
	TriangleAlert,
	X,
} from "lucide-react";
import type { HistorySourceFilter } from "#/client/features/pets/contexts/pet-vaccine-book.context";
import {
	formatCategoryLabel,
	formatShortThaiDate,
	formatSourceLabel,
	HISTORY_SOURCE_OPTIONS,
	usePetVaccineBookContext,
} from "#/client/features/pets/contexts/pet-vaccine-book.context";
import {
	GhostBadge,
	InfoBadge,
	NegativeBadge,
	SuccessBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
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
	Item,
	ItemContent,
	ItemDescription,
	ItemGroup,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";
import {
	Select,
	SelectGroup,
	SelectItem,
	SelectValue,
} from "#/client/shared/shadcn/components/ui/select";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "#/client/shared/shadcn/components/ui/table";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";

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
		openRecordDetail,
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
				<div className="flex flex-col gap-3 sm:flex-row sm:items-center">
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
						<Badge variant="secondary" className="gap-1.5 tabular-nums">
							<span>ตัวกรองที่ใช้งาน ({activeFilterCount})</span>
							<span className="text-muted-foreground">
								· พบ {filteredHistoryCount} จาก {totalHistoryCount} รายการ
							</span>
						</Badge>
						<Button
							type="button"
							variant="ghost"
							size="xs"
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
									className="min-h-11"
									onClick={clearAllFilters}
								>
									ล้างตัวกรองทั้งหมด
								</Button>
							</EmptyContent>
						) : null}
					</Empty>
				) : isMobile ? (
					<ItemGroup className="gap-3">
						{paginatedHistory.map((record) => (
							<Item
								key={record.recordId}
								variant="outline"
								render={
									<button
										type="button"
										onClick={() => openRecordDetail(record.recordId)}
									/>
								}
								className="min-h-11 w-full cursor-pointer flex-col items-stretch gap-2.5 text-left hover:bg-muted/40"
							>
								<div className="flex flex-wrap items-center justify-between gap-2">
									<time
										dateTime={record.administeredDate}
										className="text-xs font-medium text-muted-foreground tabular-nums"
									>
										{formatShortThaiDate(record.administeredDate)}
									</time>
									<div className="flex flex-wrap items-center gap-1.5">
										<GhostBadge>
											{formatCategoryLabel(record.category)}
										</GhostBadge>
										{record.verificationStatus === "VERIFIED_IN_CLINIC" ? (
											<SuccessBadge>
												<CheckCircle2 aria-hidden="true" />
												<span>{formatSourceLabel(record.source)}</span>
											</SuccessBadge>
										) : record.verificationStatus === "DOCUMENT_VERIFIED" ? (
											<InfoBadge>
												<FileCheck2 aria-hidden="true" />
												<span>ยืนยันสมุด</span>
											</InfoBadge>
										) : (
											<WarningBadge>
												<HelpCircle aria-hidden="true" />
												<span>รอยืนยัน</span>
											</WarningBadge>
										)}
									</div>
								</div>

								<ItemContent className="gap-1">
									<ItemTitle className="line-clamp-none flex-wrap gap-1.5 text-foreground">
										<span>{record.itemName}</span>
										{record.adverseReactionObserved ? (
											<NegativeBadge>
												<TriangleAlert aria-hidden="true" />
												<span>อาการข้างเคียง</span>
											</NegativeBadge>
										) : null}
									</ItemTitle>
									<ItemDescription className="leading-relaxed">
										{record.targetDiseases}
									</ItemDescription>
								</ItemContent>

								<div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
									<span className="truncate">
										{record.responsibleVetName ??
											record.externalClinicName ??
											"เจ้าของแจ้งด้วยตนเอง"}
									</span>
									<span className="flex shrink-0 items-center gap-1 font-medium text-primary">
										<span>รายละเอียด</span>
										<ChevronRight className="size-3.5" aria-hidden="true" />
									</span>
								</div>
							</Item>
						))}
					</ItemGroup>
				) : (
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead>วันที่ได้รับ</TableHead>
								<TableHead>รายการ &amp; โรคที่ป้องกัน</TableHead>
								<TableHead>แหล่งที่มา &amp; การยืนยัน</TableHead>
								<TableHead>ผู้ดำเนินการ / สถานพยาบาล</TableHead>
								<TableHead>กำหนดถัดไป / หมายเหตุ</TableHead>
								<TableHead className="w-10">
									<span className="sr-only">ดูรายละเอียด</span>
								</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{paginatedHistory.map((record) => (
								<TableRow
									key={record.recordId}
									className="cursor-pointer"
									onClick={() => openRecordDetail(record.recordId)}
								>
									<TableCell className="align-top">
										<time
											dateTime={record.administeredDate}
											className="font-medium text-foreground tabular-nums"
										>
											{formatShortThaiDate(record.administeredDate)}
										</time>
									</TableCell>

									<TableCell className="max-w-sm align-top whitespace-normal">
										<div className="flex flex-col gap-1">
											<div className="flex flex-wrap items-center gap-1.5">
												<button
													type="button"
													onClick={(event) => {
														event.stopPropagation();
														openRecordDetail(record.recordId);
													}}
													className="rounded-xs text-left font-medium text-foreground underline-offset-4 hover:text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
												>
													{record.itemName}
												</button>
												<GhostBadge>
													{formatCategoryLabel(record.category)}
												</GhostBadge>
												{record.vaccineCategory === "CORE" ? (
													<InfoBadge>วัคซีนหลัก</InfoBadge>
												) : null}
											</div>
											<p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
												{record.targetDiseases}
											</p>
										</div>
									</TableCell>

									<TableCell className="align-top">
										<div className="flex flex-col items-start gap-1">
											{record.verificationStatus === "VERIFIED_IN_CLINIC" ? (
												<SuccessBadge>
													<CheckCircle2 aria-hidden="true" />
													<span>ฉีด/ให้ในคลินิก</span>
												</SuccessBadge>
											) : record.verificationStatus === "DOCUMENT_VERIFIED" ? (
												<InfoBadge>
													<FileCheck2 aria-hidden="true" />
													<span>ยืนยันจากสมุดคลินิกอื่น</span>
												</InfoBadge>
											) : (
												<WarningBadge>
													<HelpCircle aria-hidden="true" />
													<span>เจ้าของแจ้ง (รอยืนยัน)</span>
												</WarningBadge>
											)}
											{record.lotNumber ? (
												<span className="font-mono text-xs text-muted-foreground tabular-nums">
													Lot: {record.lotNumber}
												</span>
											) : null}
										</div>
									</TableCell>

									<TableCell className="max-w-52 align-top whitespace-normal">
										<div className="flex flex-col gap-0.5 text-sm">
											<span className="text-foreground">
												{record.responsibleVetName ??
													record.externalClinicName ??
													"เจ้าของแจ้งด้วยตนเอง"}
											</span>
											<span className="flex items-center gap-1.5 text-xs text-muted-foreground">
												<span>
													{record.branchName ??
														record.externalVetName ??
														"ไม่มีเอกสารอ้างอิง"}
												</span>
												{record.attachments.length > 0 ? (
													<span className="inline-flex items-center gap-0.5 text-primary">
														<Paperclip className="size-3" aria-hidden="true" />
														<span className="tabular-nums">
															{record.attachments.length}
														</span>
													</span>
												) : null}
											</span>
										</div>
									</TableCell>

									<TableCell className="align-top">
										<div className="flex flex-col items-start gap-1">
											{record.nextDueDate ? (
												<span className="text-xs text-muted-foreground">
													ครั้งถัดไป:{" "}
													<time
														dateTime={record.nextDueDate}
														className="font-medium text-foreground tabular-nums"
													>
														{formatShortThaiDate(record.nextDueDate)}
													</time>
												</span>
											) : (
												<span className="text-xs text-muted-foreground">—</span>
											)}
											{record.adverseReactionObserved ? (
												<NegativeBadge>
													<TriangleAlert aria-hidden="true" />
													<span>พบอาการข้างเคียง</span>
												</NegativeBadge>
											) : null}
										</div>
									</TableCell>

									<TableCell className="text-right align-top">
										<ChevronRight
											className="ml-auto size-4 text-muted-foreground"
											aria-hidden="true"
										/>
									</TableCell>
								</TableRow>
							))}
						</TableBody>
					</Table>
				)}
			</AppCardContent>

			{filteredHistoryCount > 0 ? (
				<AppCardFooter className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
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
