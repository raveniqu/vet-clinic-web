import { ChevronDown, ListChecks, ListFilter, Search, X } from "lucide-react";
import { useDiagnosticOrderFormContext } from "#/client/features/encounters/contexts/diagnostic-order-form.context";
import {
	DIAGNOSTIC_EXECUTION_MODE_META,
	DIAGNOSTIC_TONE_BADGE_MAP,
	DIAGNOSTIC_TYPE_LABELS,
	formatDiagnosticAmountLabel,
} from "#/client/features/encounters/helpers/encounter-tab-diagnostics.helper";
import type { DiagnosticCatalogModeFilter } from "#/client/features/encounters/hooks/use-diagnostic-order-sheet";
import { GhostBadge } from "#/client/shared/components/app-badge";
import { AppDropdownMenuContent } from "#/client/shared/components/app-dropdown-menu";
import {
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import {
	AppInputGroup,
	AppInputGroupInput,
} from "#/client/shared/components/app-input-group";
import { Checkbox } from "#/client/shared/shadcn/components/ui/checkbox";
import {
	DropdownMenu,
	DropdownMenuGroup,
	DropdownMenuLabel,
	DropdownMenuRadioGroup,
	DropdownMenuRadioItem,
	DropdownMenuTrigger,
} from "#/client/shared/shadcn/components/ui/dropdown-menu";
import {
	Empty,
	EmptyDescription,
	EmptyHeader,
	EmptyTitle,
} from "#/client/shared/shadcn/components/ui/empty";
import { FieldContent } from "#/client/shared/shadcn/components/ui/field";
import {
	InputGroupAddon,
	InputGroupButton,
} from "#/client/shared/shadcn/components/ui/input-group";
import { Item, ItemGroup } from "#/client/shared/shadcn/components/ui/item";
import { Label } from "#/client/shared/shadcn/components/ui/label";

export function DiagnosticOrderCatalogFieldset() {
	const {
		searchInputRef,
		searchQuery,
		setSearchQuery,
		modeFilter,
		setModeFilter,
		modeFilterOptions,
		modeFilterLabel,
		filteredCatalogs,
		selectedCatalogIds,
		toggleCatalogSelection,
		isSubmitting,
	} = useDiagnosticOrderFormContext();

	return (
		<AppFieldSet>
			<AppFieldLegend>
				<ListChecks aria-hidden="true" />
				<span>เลือกรายการตรวจวินิจฉัย</span>
			</AppFieldLegend>

			<FieldContent className="flex flex-col gap-3">
				<AppInputGroup className="w-full">
					<InputGroupAddon>
						<Search
							className="size-4 text-muted-foreground"
							aria-hidden="true"
						/>
					</InputGroupAddon>
					<AppInputGroupInput
						ref={searchInputRef}
						value={searchQuery}
						onChange={(event) => setSearchQuery(event.target.value)}
						placeholder="ค้นหาชื่อรายการ รหัส หรือประเภทการตรวจ..."
						aria-label="ค้นหารายการตรวจวินิจฉัย"
					/>
					<InputGroupAddon align="inline-end" className="gap-1">
						{searchQuery.trim().length > 0 ? (
							<InputGroupButton
								type="button"
								size="icon-xs"
								variant="ghost"
								aria-label="ล้างคำค้นหา"
								onClick={() => setSearchQuery("")}
							>
								<X aria-hidden="true" />
							</InputGroupButton>
						) : null}

						<DropdownMenu>
							<DropdownMenuTrigger
								render={
									<InputGroupButton
										type="button"
										size="xs"
										variant={modeFilter === "ALL" ? "ghost" : "secondary"}
										aria-label="กรองตามรูปแบบการตรวจ"
										className="px-2"
									/>
								}
							>
								<ListFilter data-icon="inline-start" aria-hidden="true" />
								<span>{modeFilterLabel}</span>
								<ChevronDown data-icon="inline-end" aria-hidden="true" />
							</DropdownMenuTrigger>

							<AppDropdownMenuContent align="end" className="w-48">
								<DropdownMenuGroup>
									<DropdownMenuLabel>รูปแบบการตรวจ</DropdownMenuLabel>
									<DropdownMenuRadioGroup
										value={modeFilter}
										onValueChange={(nextValue) =>
											setModeFilter(nextValue as DiagnosticCatalogModeFilter)
										}
									>
										{modeFilterOptions.map((option) => (
											<DropdownMenuRadioItem
												key={option.value}
												value={option.value}
											>
												{option.label}
											</DropdownMenuRadioItem>
										))}
									</DropdownMenuRadioGroup>
								</DropdownMenuGroup>
							</AppDropdownMenuContent>
						</DropdownMenu>
					</InputGroupAddon>
				</AppInputGroup>

				{filteredCatalogs.length === 0 ? (
					<Empty className="p-6">
						<EmptyHeader>
							<EmptyTitle>ไม่พบรายการตรวจที่ตรงกับคำค้นหา</EmptyTitle>
							<EmptyDescription className="leading-relaxed">
								ลองเปลี่ยนคำค้นหาหรือเลือกดูรายการทั้งหมด
							</EmptyDescription>
						</EmptyHeader>
					</Empty>
				) : (
					<div className="max-h-64 overflow-y-auto pr-1 md:max-h-80 lg:max-h-112">
						<ItemGroup className="gap-2">
							{filteredCatalogs.map((catalog) => {
								const isSelected = selectedCatalogIds.has(
									catalog.diagnosticCatalogId,
								);
								const modeMeta =
									DIAGNOSTIC_EXECUTION_MODE_META[catalog.executionMode];
								const ModeBadge = DIAGNOSTIC_TONE_BADGE_MAP[modeMeta.tone];
								const checkboxId = `diag-cat-${catalog.diagnosticCatalogId}`;

								return (
									<Item
										key={catalog.diagnosticCatalogId}
										variant={isSelected ? "muted" : "outline"}
										className={
											isSelected ? "border-primary/30 bg-primary/5" : ""
										}
									>
										<Label
											htmlFor={checkboxId}
											className="flex w-full cursor-pointer items-start gap-3"
										>
											<Checkbox
												id={checkboxId}
												checked={isSelected}
												disabled={isSubmitting}
												onCheckedChange={() => toggleCatalogSelection(catalog)}
												className="mt-1"
											/>
											<div className="flex min-w-0 flex-1 flex-col gap-1">
												<div className="flex flex-wrap items-center justify-between gap-2">
													<span className="text-sm font-medium text-foreground">
														{catalog.diagnosticName}
													</span>
													<span className="text-sm font-semibold text-foreground tabular-nums">
														{formatDiagnosticAmountLabel(catalog.unitPrice)}
													</span>
												</div>
												<div className="flex flex-wrap items-center gap-2">
													<span className="text-xs text-muted-foreground tabular-nums">
														{catalog.diagnosticCode}
													</span>
													<GhostBadge>
														{DIAGNOSTIC_TYPE_LABELS[catalog.diagnosticType]}
													</GhostBadge>
													<ModeBadge>{modeMeta.label}</ModeBadge>
												</div>
												{catalog.referenceRangeNote ? (
													<p className="text-xs leading-relaxed text-muted-foreground">
														{catalog.referenceRangeNote}
													</p>
												) : null}
											</div>
										</Label>
									</Item>
								);
							})}
						</ItemGroup>
					</div>
				)}
			</FieldContent>
		</AppFieldSet>
	);
}
