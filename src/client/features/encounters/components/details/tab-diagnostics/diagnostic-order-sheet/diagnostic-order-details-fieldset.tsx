import { Broom, ClipboardPen, Pencil, X } from "lucide-react";
import { useDiagnosticOrderFormContext } from "#/client/features/encounters/contexts/diagnostic-order-form.context";
import {
	DIAGNOSTIC_EXECUTION_MODE_META,
	DIAGNOSTIC_TONE_BADGE_MAP,
	formatDiagnosticAmountLabel,
} from "#/client/features/encounters/helpers/encounter-tab-diagnostics.helper";
import {
	GhostBadge,
	InfoBadge,
	NegativeBadge,
} from "#/client/shared/components/app-badge";
import {
	AppFieldDescription,
	AppFieldError,
	AppFieldLabel,
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import { extractFormErrorMessage } from "#/client/shared/components/app-form";
import {
	AppInput,
	AppTextarea,
} from "#/client/shared/components/app-input-group";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { AppPopoverContent } from "#/client/shared/components/app-popover";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Field,
	FieldContent,
} from "#/client/shared/shadcn/components/ui/field";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemGroup,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";
import {
	Popover,
	PopoverDescription,
	PopoverHeader,
	PopoverTitle,
	PopoverTrigger,
} from "#/client/shared/shadcn/components/ui/popover";
import { ENCOUNTER_DIAGNOSTIC_INDICATION_MAX_LENGTH } from "#/shared/schemas/encounters/encounter-inputs.schema";

export function DiagnosticOrderDetailsFieldset() {
	const {
		form,
		selectedItems,
		catalogById,
		selectedCount,
		estimatedSubtotalLabel,
		removeSelectedItem,
		editingCatalogId,
		draftExternalLabName,
		draftClinicalIndication,
		draftIndicationLength,
		isIndicationOverLimit,
		draftLabError,
		draftIndicationError,
		handleItemPopoverOpenChange,
		handleDraftExternalLabChange,
		handleDraftIndicationChange,
		applyExternalLabDraftPreset,
		resetItemDetailsDraft,
		closeItemPopover,
		applyItemDetailsDraft,
		externalLabPresets,
		isSubmitting,
	} = useDiagnosticOrderFormContext();

	return (
		<AppFieldSet>
			<AppFieldLegend className="w-full">
				<span className="flex flex-1 items-center gap-2">
					<ClipboardPen aria-hidden="true" />
					<span className="tabular-nums">
						รายการตรวจที่เลือก ({selectedCount})
					</span>
				</span>
				<GhostBadge className="shrink-0 tabular-nums">
					รวม {estimatedSubtotalLabel}
				</GhostBadge>
			</AppFieldLegend>

			<FieldContent className="flex flex-col gap-2">
				<form.Field name="items">
					{(itemsField) => {
						const arrayError = extractFormErrorMessage(
							itemsField.state.meta.errors[0],
						);
						return arrayError ? (
							<AppFieldError>{arrayError}</AppFieldError>
						) : null;
					}}
				</form.Field>

				{selectedItems.length === 0 ? (
					<AppFieldDescription>
						กรุณาติ๊กเลือกรายการตรวจจากรายการด้านบนอย่างน้อย 1 รายการ
						แล้วกดแก้ไขเพิ่มเติมได้เมื่อต้องการระบุข้อบ่งชี้หรือห้องปฏิบัติการภายนอก
					</AppFieldDescription>
				) : (
					<ItemGroup className="gap-2">
						{selectedItems.map((selectedItem) => {
							const catalog = catalogById.get(selectedItem.diagnosticCatalogId);
							const diagnosticName =
								catalog?.diagnosticName ??
								`รายการ #${selectedItem.diagnosticCatalogId}`;
							const modeMeta =
								DIAGNOSTIC_EXECUTION_MODE_META[selectedItem.executionMode];
							const ModeBadge = DIAGNOSTIC_TONE_BADGE_MAP[modeMeta.tone];
							const isPopoverOpen =
								editingCatalogId === selectedItem.diagnosticCatalogId;
							const trimmedLab = selectedItem.externalLabName.trim();
							const trimmedIndication = selectedItem.clinicalIndication.trim();
							const needsExternalLab =
								selectedItem.executionMode === "OUTSOURCED" &&
								trimmedLab.length === 0;
							const labInputId = `diag-external-lab-${selectedItem.diagnosticCatalogId}`;
							const labErrorId = `diag-external-lab-error-${selectedItem.diagnosticCatalogId}`;
							const indicationInputId = `diag-indication-${selectedItem.diagnosticCatalogId}`;
							const indicationErrorId = `diag-indication-error-${selectedItem.diagnosticCatalogId}`;

							return (
								<Item key={selectedItem.diagnosticCatalogId} variant="outline">
									<ItemContent>
										<ItemTitle className="flex flex-wrap items-center gap-2 p-px">
											<span className="truncate text-sm font-medium text-foreground">
												{diagnosticName}
											</span>
											<ModeBadge>{modeMeta.label}</ModeBadge>
											{needsExternalLab ? (
												<NegativeBadge>รอระบุห้องแล็บ</NegativeBadge>
											) : null}
											{trimmedIndication ? <InfoBadge>มีข้อบ่งชี้</InfoBadge> : null}
										</ItemTitle>
										<ItemDescription>
											<span className="truncate text-xs text-muted-foreground tabular-nums">
												{catalog ? `${catalog.diagnosticCode} · ` : ""}
												{catalog
													? formatDiagnosticAmountLabel(catalog.unitPrice)
													: "—"}
												{trimmedLab ? ` · ${trimmedLab}` : ""}
											</span>
											{trimmedIndication ? (
												<p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
													ข้อบ่งชี้: {trimmedIndication}
												</p>
											) : null}
										</ItemDescription>
									</ItemContent>

									<ItemActions>
										<Popover
											open={isPopoverOpen}
											onOpenChange={(nextOpen) =>
												handleItemPopoverOpenChange(
													selectedItem.diagnosticCatalogId,
													nextOpen,
												)
											}
										>
											<PopoverTrigger
												render={
													<Button
														type="button"
														variant="ghost"
														size="icon-xs"
														disabled={isSubmitting}
														aria-label={`ปรับรายละเอียดคำสั่งตรวจ ${diagnosticName}`}
													/>
												}
											>
												<Pencil aria-hidden="true" />
											</PopoverTrigger>

											<AppPopoverContent
												align="end"
												side="top"
												className="flex w-80 flex-col gap-4 sm:w-96"
											>
												<PopoverHeader>
													<PopoverTitle className="text-sm font-semibold text-foreground">
														ปรับรายละเอียดคำสั่งตรวจ
													</PopoverTitle>
													<PopoverDescription className="text-xs leading-relaxed tabular-nums">
														{diagnosticName}
														{catalog
															? ` (${formatDiagnosticAmountLabel(catalog.unitPrice)})`
															: ""}
													</PopoverDescription>
												</PopoverHeader>

												{selectedItem.executionMode === "OUTSOURCED" ? (
													<Field
														data-invalid={Boolean(draftLabError)}
														className="gap-2"
													>
														<AppFieldLabel htmlFor={labInputId}>
															ชื่อห้องปฏิบัติการภายนอก{" "}
															<span className="font-bold text-destructive">
																*
															</span>
														</AppFieldLabel>

														<div className="flex flex-wrap items-center gap-1">
															{externalLabPresets.map((preset) => (
																<Button
																	key={preset}
																	type="button"
																	size="xs"
																	variant="outline"
																	className={BUTTON_TRANSLUCENT_HOVER}
																	onClick={() =>
																		applyExternalLabDraftPreset(preset)
																	}
																>
																	{preset}
																</Button>
															))}
														</div>

														<AppInput
															id={labInputId}
															value={draftExternalLabName}
															aria-invalid={Boolean(draftLabError)}
															aria-describedby={
																draftLabError ? labErrorId : undefined
															}
															placeholder="ระบุชื่อศูนย์ตรวจหรือห้องปฏิบัติการปลายทาง..."
															onChange={(event) =>
																handleDraftExternalLabChange(event.target.value)
															}
														/>

														{draftLabError ? (
															<AppFieldError id={labErrorId}>
																{draftLabError}
															</AppFieldError>
														) : null}
													</Field>
												) : null}

												<Field
													data-invalid={Boolean(draftIndicationError)}
													className="gap-2"
												>
													<div className="flex items-center justify-between gap-2">
														<AppFieldLabel htmlFor={indicationInputId}>
															ข้อบ่งชี้ทางคลินิก (ถ้ามี)
														</AppFieldLabel>
														<span
															className={
																isIndicationOverLimit
																	? "text-xs font-medium text-destructive tabular-nums"
																	: "text-xs text-muted-foreground tabular-nums"
															}
														>
															{draftIndicationLength}/
															{ENCOUNTER_DIAGNOSTIC_INDICATION_MAX_LENGTH}
														</span>
													</div>

													<AppTextarea
														id={indicationInputId}
														rows={3}
														value={draftClinicalIndication}
														aria-invalid={Boolean(draftIndicationError)}
														aria-describedby={
															draftIndicationError
																? indicationErrorId
																: undefined
														}
														placeholder="เช่น ซึม อาเจียน 3 ครั้ง ประเมินค่าไตและเม็ดเลือด..."
														className="leading-relaxed"
														onChange={(event) =>
															handleDraftIndicationChange(event.target.value)
														}
													/>

													{draftIndicationError ? (
														<AppFieldError id={indicationErrorId}>
															{draftIndicationError}
														</AppFieldError>
													) : null}
												</Field>

												<div className="flex flex-wrap items-center justify-between gap-2">
													<Button
														type="button"
														variant="ghost"
														className={BUTTON_TRANSLUCENT_HOVER}
														size="sm"
														onClick={resetItemDetailsDraft}
													>
														<Broom aria-hidden="true" />
														<span>ล้าง</span>
													</Button>
													<div className="flex items-center gap-2">
														<Button
															type="button"
															variant="outline"
															className={BUTTON_TRANSLUCENT_HOVER}
															size="sm"
															onClick={closeItemPopover}
														>
															ยกเลิก
														</Button>
														<Button
															type="button"
															variant="default"
															size="sm"
															onClick={applyItemDetailsDraft}
														>
															นำไปใช้
														</Button>
													</div>
												</div>
											</AppPopoverContent>
										</Popover>

										<Button
											type="button"
											variant="ghost"
											size="icon-xs"
											disabled={isSubmitting}
											aria-label={`นำรายการ ${diagnosticName} ออก`}
											onClick={() =>
												removeSelectedItem(selectedItem.diagnosticCatalogId)
											}
										>
											<X aria-hidden="true" />
										</Button>
									</ItemActions>
								</Item>
							);
						})}
					</ItemGroup>
				)}
			</FieldContent>
		</AppFieldSet>
	);
}
