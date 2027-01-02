import {
	CheckCircle2,
	FileCheck2,
	HelpCircle,
	PackageCheck,
	SearchX,
	Syringe,
	TriangleAlert,
} from "lucide-react";
import { formatBahtAmount } from "#/client/features/encounters/helpers/encounter-tab-safety.helper";
import { useEncounterVaccineHistoryCard } from "#/client/features/encounters/hooks/use-encounter-vaccine-history-card";
import { AppAlert } from "#/client/shared/components/app-alert";
import {
	GhostBadge,
	InfoBadge,
	NegativeBadge,
	SuccessBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import {
	AppCard,
	AppCardContent,
	AppCardDescription,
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
import {
	formatCategoryLabel,
	formatDispensedInventorySummary,
	formatRouteLabel,
	formatShortThaiDate,
	formatSourceLabel,
	formatVerificationLabel,
} from "#/client/shared/helpers/clinical-vaccine-display.helper";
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
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemGroup,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";

export function EncounterVaccineHistoryCard() {
	const {
		searchInputRef,
		historySearch,
		setHistorySearch,
		clearHistorySearch,
		sourceFilter,
		setSourceFilter,
		sourceOptions,
		historyPage,
		setHistoryPage,
		totalHistoryPages,
		filteredHistoryCount,
		totalRawHistoryCount,
		paginatedHistory,
		canReportAdverseReactionNow,
		isClosedCase,
		openAdverseReactionDialog,
	} = useEncounterVaccineHistoryCard();

	const hasActiveFilters =
		historySearch.trim().length > 0 || sourceFilter !== "ALL";

	return (
		<AppCard>
			<AppCardHeader>
				<AppCardTitle className="flex flex-wrap items-center gap-2">
					<Syringe className="size-4 text-primary" aria-hidden="true" />
					<span>ประวัติการรับวัคซีน ถ่ายพยาธิ และป้องกันปรสิต</span>
					<GhostBadge className="tabular-nums">
						ทั้งหมด {totalRawHistoryCount} รายการ
					</GhostBadge>
				</AppCardTitle>
				<AppCardDescription className="text-sm leading-relaxed">
					รวมประวัติการฉีดในคลินิก, จากคลินิกอื่น, และคำบอกเล่าเจ้าของ
					{isClosedCase && canReportAdverseReactionNow
						? " · สามารถรายงานอาการไม่พึงประสงค์หลังปิดเคสได้จากประวัติแต่ละรายการ"
						: ""}
				</AppCardDescription>
			</AppCardHeader>

			<AppCardContent className="flex flex-col gap-4">
				<AppSearchInput
					inputRef={searchInputRef}
					value={historySearch}
					onChange={(event) => setHistorySearch(event.target.value)}
					onClear={clearHistorySearch}
					hasSearchTerm={historySearch.trim().length > 0}
					placeholder="ค้นหาชื่อวัคซีน, เลขล็อต, คลินิก, รหัสเคส..."
					ariaLabel="ค้นหาประวัติวัคซีน"
					endAddon={
						<AppSearchFilterMenu
							value={sourceFilter}
							defaultValue="ALL"
							options={sourceOptions}
							menuLabel="แหล่งที่มา"
							ariaLabel="กรองตามแหล่งที่มา"
							onValueChange={setSourceFilter}
						/>
					}
				/>

				{paginatedHistory.length === 0 ? (
					<Empty>
						<EmptyHeader>
							<EmptyMedia variant="icon">
								<SearchX aria-hidden="true" />
							</EmptyMedia>
							<EmptyTitle>
								{hasActiveFilters
									? "ไม่พบประวัติวัคซีนที่ตรงกับเงื่อนไขการค้นหา"
									: "ยังไม่มีประวัติการให้วัคซีนหรือป้องกันปรสิต"}
							</EmptyTitle>
							<EmptyDescription>
								{hasActiveFilters
									? "ลองล้างตัวกรองหรือเปลี่ยนคำค้นหาใหม่"
									: "บันทึกการฉีดวัคซีนจากคลินิกนี้หรือกรอกประวัติเดิมจากสมุดวัคซีนได้ทันที"}
							</EmptyDescription>
						</EmptyHeader>
						{hasActiveFilters ? (
							<EmptyContent>
								<Button
									type="button"
									variant="outline"
									size="sm"
									onClick={() => {
										setHistorySearch("");
										setSourceFilter("ALL");
									}}
								>
									ล้างตัวกรองทั้งหมด
								</Button>
							</EmptyContent>
						) : null}
					</Empty>
				) : (
					<ItemGroup className="gap-3">
						{paginatedHistory.map((record) => (
							<Item key={record.recordId} variant="muted" className="gap-4">
								<ItemContent className="min-w-0 gap-2">
									<ItemTitle className="flex-wrap gap-2 p-px">
										<span className="text-base">{record.itemName}</span>
										{record.vaccineCategory ? (
											<InfoBadge>
												{record.vaccineCategory === "CORE"
													? "วัคซีนหลัก"
													: "วัคซีนทางเลือก"}
											</InfoBadge>
										) : null}
										<GhostBadge>
											{formatCategoryLabel(record.category)}
										</GhostBadge>
										{record.source === "IN_CLINIC" ? (
											<SuccessBadge>
												<CheckCircle2 aria-hidden="true" />
												<span>{formatSourceLabel(record.source)}</span>
											</SuccessBadge>
										) : record.source === "EXTERNAL_CLINIC" ? (
											<InfoBadge>
												<FileCheck2 aria-hidden="true" />
												<span>{formatSourceLabel(record.source)}</span>
											</InfoBadge>
										) : (
											<WarningBadge>
												<HelpCircle aria-hidden="true" />
												<span>{formatSourceLabel(record.source)}</span>
											</WarningBadge>
										)}
										{record.adverseReactionObserved ? (
											<NegativeBadge>
												<TriangleAlert aria-hidden="true" />
												<span>พบอาการไม่พึงประสงค์</span>
											</NegativeBadge>
										) : null}
									</ItemTitle>

									<ItemDescription className="line-clamp-none text-sm leading-relaxed">
										ป้องกัน: {record.targetDiseases} ·{" "}
										{formatVerificationLabel(record.verificationStatus)}
									</ItemDescription>

									<div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground tabular-nums">
										<span>
											วันที่ให้: {formatShortThaiDate(record.administeredDate)}
										</span>
										{record.lotNumber ? (
											<span>เลขล็อต: {record.lotNumber}</span>
										) : null}
										{record.expiryDate ? (
											<span>
												วันหมดอายุ: {formatShortThaiDate(record.expiryDate)}
											</span>
										) : null}
										{record.manufacturer ? (
											<span>ผู้ผลิต: {record.manufacturer}</span>
										) : null}
										{record.route ? (
											<span>
												วิธีให้: {formatRouteLabel(record.route)}
												{record.injectionSite
													? ` (${record.injectionSite})`
													: ""}
											</span>
										) : null}
										{record.administeredByName ? (
											<span>ผู้ดำเนินการ: {record.administeredByName}</span>
										) : record.externalClinicName ? (
											<span>
												คลินิกเดิม: {record.externalClinicName}
												{record.externalVetName
													? ` (${record.externalVetName})`
													: ""}
											</span>
										) : null}
										{record.encounterCode ? (
											<span>เคส: {record.encounterCode}</span>
										) : null}
									</div>

									{record.serviceNameSnapshot || record.dispensingNumber ? (
										<div className="flex flex-wrap items-center gap-2">
											{record.serviceNameSnapshot ? (
												<InfoBadge className="tabular-nums">
													เชื่อมค่าบริการ: {record.serviceNameSnapshot} (
													{formatBahtAmount(record.unitPriceSnapshot)})
												</InfoBadge>
											) : null}
											{record.dispensingNumber ? (
												<GhostBadge className="font-mono tabular-nums">
													<PackageCheck aria-hidden="true" />
													<span>{formatDispensedInventorySummary(record)}</span>
												</GhostBadge>
											) : null}
										</div>
									) : null}

									{record.adverseReactionObserved &&
									record.adverseReactionSummary ? (
										<AppAlert
											alertType="warning"
											title="อาการไม่พึงประสงค์หลังรับวัคซีน"
											description={record.adverseReactionSummary}
										/>
									) : null}

									{record.notes && !record.adverseReactionObserved ? (
										<p className="text-xs leading-relaxed text-muted-foreground">
											หมายเหตุ: {record.notes}
										</p>
									) : null}
								</ItemContent>

								{canReportAdverseReactionNow &&
								!record.adverseReactionObserved ? (
									<ItemActions>
										<Button
											type="button"
											size="xs"
											variant="outline"
											onClick={() => openAdverseReactionDialog(record)}
										>
											<TriangleAlert
												data-icon="inline-start"
												aria-hidden="true"
											/>
											<span>รายงานอาการไม่พึงประสงค์</span>
										</Button>
									</ItemActions>
								) : null}
							</Item>
						))}
					</ItemGroup>
				)}
			</AppCardContent>

			{filteredHistoryCount > 0 ? (
				<AppCardFooter className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
					<AppCardFooterDescription className="tabular-nums">
						หน้า {historyPage} จาก {totalHistoryPages} · แสดง{" "}
						{paginatedHistory.length} จากทั้งหมด {filteredHistoryCount} รายการ
					</AppCardFooterDescription>
					{totalHistoryPages > 1 ? (
						<AppPagination
							currentPage={historyPage}
							totalPages={totalHistoryPages}
							canGoPrevious={historyPage > 1}
							canGoNext={historyPage < totalHistoryPages}
							goToPage={setHistoryPage}
							goToPreviousPage={() => setHistoryPage(historyPage - 1)}
							goToNextPage={() => setHistoryPage(historyPage + 1)}
						/>
					) : null}
				</AppCardFooter>
			) : null}
		</AppCard>
	);
}
