import { Lock, Plus, Search, Star, Stethoscope, Trash2 } from "lucide-react";
import { useEncounterDiagnosesCard } from "#/client/features/encounters/hooks/use-encounter-diagnoses-card";
import type { CommonVeterinaryDiagnosisOption } from "#/client/features/encounters/models/encounters-forms.model";
import { ENCOUNTER_DIAGNOSIS_TYPE_OPTIONS } from "#/client/features/encounters/models/encounters-forms.model";
import {
	GhostBadge,
	InfoBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import {
	AppCard,
	AppCardAction,
	AppCardContent,
	AppCardDescription,
	AppCardHeader,
	AppCardTitle,
} from "#/client/shared/components/app-card";
import {
	AppFieldError,
	AppFieldLabel,
} from "#/client/shared/components/app-field";
import { extractFormErrorMessage } from "#/client/shared/components/app-form";
import { AppComboboxInput } from "#/client/shared/components/app-input-group";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { Checkbox } from "#/client/shared/shadcn/components/ui/checkbox";
import {
	Combobox,
	ComboboxCollection,
	ComboboxContent,
	ComboboxEmpty,
	ComboboxItem,
	ComboboxList,
} from "#/client/shared/shadcn/components/ui/combobox";
import { Field } from "#/client/shared/shadcn/components/ui/field";
import { InputGroupAddon } from "#/client/shared/shadcn/components/ui/input-group";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemGroup,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";

export function EncounterDiagnosesCard() {
	const {
		form,
		isTerminal,
		canManageDiagnoses,
		isMutatingDiagnoses,
		diagnoses,
		catalogOptions,
		filteredCatalogOptions,
		setCatalogSearchQuery,
		findSelectedCatalogOption,
		handleSetPrimary,
		handleRemoveDiagnosis,
	} = useEncounterDiagnosesCard();

	return (
		<AppCard>
			<AppCardHeader>
				<AppCardTitle>
					<Stethoscope className="size-4 text-primary" aria-hidden="true" />
					<span>คำวินิจฉัยโรค</span>
				</AppCardTitle>
				<AppCardDescription className="leading-relaxed">
					ระบุคำวินิจฉัยได้มากกว่า 1 รายการ พร้อมกำหนดคำวินิจฉัยหลักของเคสได้ 1 รายการ
				</AppCardDescription>
				<AppCardAction>
					{isTerminal ? (
						<GhostBadge>
							<Lock aria-hidden="true" />
							<span>ล็อกตามสถานะเคส</span>
						</GhostBadge>
					) : (
						<InfoBadge className="tabular-nums">
							{diagnoses.length} รายการ
						</InfoBadge>
					)}
				</AppCardAction>
			</AppCardHeader>

			<AppCardContent className="flex flex-col gap-4">
				{canManageDiagnoses ? (
					<>
						<form
							onSubmit={(event) => {
								event.preventDefault();
								event.stopPropagation();
								void form.handleSubmit();
							}}
							className="flex flex-col gap-3"
						>
							<div className="grid grid-cols-1 gap-3 md:grid-cols-12">
								<div className="md:col-span-7">
									<form.Field name="diagnosisName">
										{(field) => {
											const firstError = extractFormErrorMessage(
												field.state.meta.errors[0],
											);
											const isInvalid = Boolean(firstError);
											const selectedCatalogOption = findSelectedCatalogOption(
												field.state.value,
											);
											return (
												<Field data-invalid={isInvalid}>
													<AppFieldLabel htmlFor="diagnosis-name-combobox">
														<span>ชื่อโรคหรือการวินิจฉัย</span>
														<span className="font-bold text-destructive">
															*
														</span>
													</AppFieldLabel>

													<Combobox<CommonVeterinaryDiagnosisOption>
														items={catalogOptions}
														filteredItems={filteredCatalogOptions}
														filter={null}
														value={selectedCatalogOption}
														inputValue={field.state.value}
														onInputValueChange={(nextValue, details) => {
															if (details.reason === "input-clear") {
																details.cancel();
																return;
															}
															if (
																details.reason === "input-change" ||
																details.reason === "clear-press"
															) {
																field.handleChange(nextValue);
																setCatalogSearchQuery(nextValue);
															}
														}}
														onValueChange={(selected, details) => {
															if (!selected) {
																if (details.reason === "clear-press") {
																	field.handleChange("");
																	setCatalogSearchQuery("");
																}
																return;
															}
															field.handleChange(selected.label);
															setCatalogSearchQuery("");
														}}
														itemToStringLabel={(item) => item.label}
														isItemEqualToValue={(a, b) => a.key === b.key}
													>
														<AppComboboxInput
															id="diagnosis-name-combobox"
															placeholder="เลือกจากรายการโรคพบบ่อย หรือพิมพ์ชื่อโรค..."
															showClear={field.state.value.length > 0}
															aria-invalid={isInvalid}
															onBlur={field.handleBlur}
														>
															<InputGroupAddon align="inline-start">
																<Search
																	className="size-4 text-muted-foreground"
																	aria-hidden="true"
																/>
															</InputGroupAddon>
														</AppComboboxInput>

														<ComboboxContent className="z-50 w-(--anchor-width) bg-popover/95 backdrop-blur-md">
															<ComboboxList>
																<ComboboxEmpty className="px-4 py-4 text-center text-sm leading-relaxed text-muted-foreground">
																	ไม่พบในรายการแนะนำ —
																	สามารถพิมพ์ชื่อโรคนี้แล้วกดเพิ่มได้เลย
																</ComboboxEmpty>
																<ComboboxCollection>
																	{(item: CommonVeterinaryDiagnosisOption) => (
																		<ComboboxItem
																			key={item.key}
																			value={item}
																			className="gap-2 py-2"
																		>
																			<div className="flex min-w-0 flex-1 flex-col gap-1">
																				<span className="text-sm font-medium text-foreground">
																					{item.label}
																				</span>
																				<span className="text-xs text-muted-foreground">
																					กลุ่มระบบ: {item.category}
																				</span>
																			</div>
																		</ComboboxItem>
																	)}
																</ComboboxCollection>
															</ComboboxList>
														</ComboboxContent>
													</Combobox>

													{firstError ? (
														<AppFieldError>{firstError}</AppFieldError>
													) : null}
												</Field>
											);
										}}
									</form.Field>
								</div>

								<div className="md:col-span-5">
									<form.AppField name="diagnosisType">
										{(field) => (
											<field.SelectField
												label="ประเภทคำวินิจฉัย"
												options={ENCOUNTER_DIAGNOSIS_TYPE_OPTIONS}
												placeholder="เลือกประเภท"
											/>
										)}
									</form.AppField>
								</div>
							</div>

							<form.AppField name="notes">
								{(field) => (
									<field.TextField
										label="หมายเหตุคำวินิจฉัย (ถ้ามี)"
										placeholder="ระบุตำแหน่ง ข้างที่พบ หรือความรุนแรง..."
									/>
								)}
							</form.AppField>

							<div className="flex flex-wrap items-center justify-between gap-3">
								<form.Field name="isPrimary">
									{(field) => (
										<label
											htmlFor="diagnosis-is-primary"
											className="flex cursor-pointer items-center gap-2 text-sm text-foreground"
										>
											<Checkbox
												id="diagnosis-is-primary"
												checked={field.state.value}
												onCheckedChange={(checked) =>
													field.handleChange(checked === true)
												}
											/>
											<span>กำหนดเป็นการวินิจฉัยหลักของเคส</span>
										</label>
									)}
								</form.Field>

								<form.AppForm>
									<form.SubmitButton size="sm" loadingLabel="กำลังเพิ่มคำวินิจฉัย...">
										<Plus aria-hidden="true" />
										<span>เพิ่มคำวินิจฉัย</span>
									</form.SubmitButton>
								</form.AppForm>
							</div>
						</form>

						<Separator />
					</>
				) : null}

				{diagnoses.length === 0 ? (
					<p className="text-sm leading-relaxed text-muted-foreground">
						ยังไม่มีรายการคำวินิจฉัยในเคสนี้
						{canManageDiagnoses
							? " สามารถเลือกจากรายการโรคพบบ่อยหรือพิมพ์ชื่อโรคใหม่ด้านบนได้ทันที"
							: ""}
					</p>
				) : (
					<ItemGroup className="gap-2">
						{diagnoses.map((item) => (
							<Item
								key={item.diagnosisId}
								variant="outline"
								size="xs"
								className="gap-2 p-3"
							>
								<ItemContent className="gap-2">
									<div className="flex flex-wrap items-center gap-2">
										<ItemTitle className="text-sm font-semibold">
											{item.diagnosisName}
										</ItemTitle>
										{item.isPrimary ? <InfoBadge>วินิจฉัยหลัก</InfoBadge> : null}
										{item.typeTone === "info" ? (
											<InfoBadge>{item.typeLabel}</InfoBadge>
										) : item.typeTone === "warning" ? (
											<WarningBadge>{item.typeLabel}</WarningBadge>
										) : (
											<GhostBadge>{item.typeLabel}</GhostBadge>
										)}
									</div>

									{item.notes ? (
										<ItemDescription className="text-sm leading-relaxed text-muted-foreground">
											{item.notes}
										</ItemDescription>
									) : null}

									<p className="text-xs text-muted-foreground tabular-nums">
										บันทึกโดย {item.diagnosedByName} · {item.createdAtLabel}
									</p>
								</ItemContent>

								{canManageDiagnoses ? (
									<ItemActions className="gap-2">
										{!item.isPrimary ? (
											<Button
												type="button"
												variant="outline"
												size="xs"
												disabled={isMutatingDiagnoses}
												onClick={() => void handleSetPrimary(item.diagnosisId)}
											>
												<Star aria-hidden="true" />
												<span>ตั้งเป็นหลัก</span>
											</Button>
										) : null}
										<Button
											type="button"
											variant="ghost"
											size="icon-xs"
											disabled={isMutatingDiagnoses}
											aria-label={`ลบคำวินิจฉัย ${item.diagnosisName}`}
											onClick={() =>
												void handleRemoveDiagnosis(item.diagnosisId)
											}
										>
											<Trash2 aria-hidden="true" />
										</Button>
									</ItemActions>
								) : null}
							</Item>
						))}
					</ItemGroup>
				)}
			</AppCardContent>
		</AppCard>
	);
}
