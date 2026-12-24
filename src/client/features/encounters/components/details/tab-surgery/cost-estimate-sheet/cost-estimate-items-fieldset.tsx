import { ListChecks, Plus, Search, Trash2, X } from "lucide-react";
import { useCostEstimateFormContext } from "#/client/features/encounters/contexts/cost-estimate-form.context";
import { formatSurgeryPriceLabel } from "#/client/features/encounters/helpers/encounter-tab-surgery.helper";
import { GhostBadge } from "#/client/shared/components/app-badge";
import {
	AppFieldLabel,
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import {
	AppInput,
	AppInputGroup,
	AppInputGroupInput,
} from "#/client/shared/components/app-input-group";
import { BUTTON_TRANSLUCENT_DESTRUCTIVE_HOVER } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Empty,
	EmptyDescription,
	EmptyHeader,
	EmptyTitle,
} from "#/client/shared/shadcn/components/ui/empty";
import {
	Field,
	FieldContent,
} from "#/client/shared/shadcn/components/ui/field";
import {
	InputGroupAddon,
	InputGroupButton,
} from "#/client/shared/shadcn/components/ui/input-group";
import { Item, ItemGroup } from "#/client/shared/shadcn/components/ui/item";

export function CostEstimateItemsFieldset() {
	const {
		searchQuery,
		setSearchQuery,
		filteredCatalogOptions,
		lines,
		addLineFromOption,
		updateLineField,
		removeLine,
		isSubmitting,
	} = useCostEstimateFormContext();

	return (
		<AppFieldSet>
			<AppFieldLegend>
				<ListChecks aria-hidden="true" />
				<span>รายการบริการและยาประมาณการ</span>
			</AppFieldLegend>

			<FieldContent className="flex flex-col gap-4">
				<div className="flex flex-col gap-2">
					<AppInputGroup className="w-full">
						<InputGroupAddon>
							<Search
								className="size-4 text-muted-foreground"
								aria-hidden="true"
							/>
						</InputGroupAddon>
						<AppInputGroupInput
							value={searchQuery}
							onChange={(event) => setSearchQuery(event.target.value)}
							placeholder="ค้นหาบริการผ่าตัด ตรวจเลือด หรือค่ายาเพื่อเพิ่มเข้าใบประเมิน..."
							aria-label="ค้นหารายการสำหรับใบประเมินค่ารักษา"
						/>
						{searchQuery.trim().length > 0 ? (
							<InputGroupAddon align="inline-end">
								<InputGroupButton
									type="button"
									size="icon-xs"
									variant="ghost"
									aria-label="ล้างคำค้นหา"
									onClick={() => setSearchQuery("")}
								>
									<X aria-hidden="true" />
								</InputGroupButton>
							</InputGroupAddon>
						) : null}
					</AppInputGroup>

					<div className="flex flex-wrap gap-2">
						{filteredCatalogOptions.map((option) => (
							<Button
								key={option.key}
								type="button"
								size="xs"
								variant="outline"
								disabled={isSubmitting}
								onClick={() => addLineFromOption(option)}
							>
								<Plus data-icon="inline-start" aria-hidden="true" />
								<span className="tabular-nums">
									{option.label} (
									{formatSurgeryPriceLabel(option.defaultUnitPrice)})
								</span>
							</Button>
						))}
					</div>
				</div>

				{lines.length === 0 ? (
					<Empty className="py-4">
						<EmptyHeader>
							<EmptyTitle>ยังไม่มีรายการในใบประเมิน</EmptyTitle>
							<EmptyDescription>
								กดเลือกบริการหรือรายการยาด้านบนอย่างน้อย 1 รายการ
							</EmptyDescription>
						</EmptyHeader>
					</Empty>
				) : (
					<ItemGroup className="gap-3">
						{lines.map((line, index) => (
							<Item
								key={line.clientKey}
								variant="outline"
								className="flex-col items-stretch gap-3 p-3"
							>
								<div className="flex items-start justify-between gap-2">
									<div className="flex flex-wrap items-center gap-2">
										<GhostBadge>
											{line.itemSourceType === "SERVICE"
												? "บริการคลินิก"
												: "ยาและเวชภัณฑ์"}
										</GhostBadge>
										<span className="text-sm font-semibold text-foreground">
											{line.itemNameSnapshot}
										</span>
									</div>
									<Button
										type="button"
										size="icon-xs"
										variant="ghost"
										className={BUTTON_TRANSLUCENT_DESTRUCTIVE_HOVER}
										disabled={isSubmitting}
										aria-label={`ลบรายการ ${line.itemNameSnapshot}`}
										onClick={() => removeLine(line.clientKey)}
									>
										<Trash2 aria-hidden="true" />
									</Button>
								</div>

								<div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
									<Field className="gap-1">
										<AppFieldLabel htmlFor={`est-qty-${index}`}>
											จำนวน
										</AppFieldLabel>
										<AppInput
											id={`est-qty-${index}`}
											type="number"
											step="0.5"
											min="0.1"
											value={line.quantityText}
											disabled={isSubmitting}
											onChange={(event) =>
												updateLineField(
													line.clientKey,
													"quantityText",
													event.target.value,
												)
											}
										/>
									</Field>

									<Field className="gap-1">
										<AppFieldLabel htmlFor={`est-min-${index}`}>
											ราคาต่ำสุด/หน่วย (บาท)
										</AppFieldLabel>
										<AppInput
											id={`est-min-${index}`}
											type="number"
											min="0"
											value={line.unitPriceMinText}
											disabled={isSubmitting}
											onChange={(event) =>
												updateLineField(
													line.clientKey,
													"unitPriceMinText",
													event.target.value,
												)
											}
										/>
									</Field>

									<Field className="gap-1">
										<AppFieldLabel htmlFor={`est-max-${index}`}>
											ราคาสูงสุด/หน่วย (บาท)
										</AppFieldLabel>
										<AppInput
											id={`est-max-${index}`}
											type="number"
											min="0"
											value={line.unitPriceMaxText}
											disabled={isSubmitting}
											onChange={(event) =>
												updateLineField(
													line.clientKey,
													"unitPriceMaxText",
													event.target.value,
												)
											}
										/>
									</Field>
								</div>
							</Item>
						))}
					</ItemGroup>
				)}
			</FieldContent>
		</AppFieldSet>
	);
}
