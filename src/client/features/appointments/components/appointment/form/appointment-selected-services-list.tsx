import { Pencil, RotateCcw, X } from "lucide-react";
import {
	SERVICE_DURATION_MAX_MINUTES,
	SERVICE_DURATION_MIN_MINUTES,
	SERVICE_NOTES_MAX_LENGTH,
	useAppointmentSelectedServicesList,
} from "#/client/features/appointments/hooks/appointment/use-appointment-selected-services-list";
import { AppAlert } from "#/client/shared/components/app-alert";
import { InfoBadge } from "#/client/shared/components/app-badge";
import {
	AppFieldDescription,
	AppFieldError,
	AppFieldLabel,
} from "#/client/shared/components/app-field";
import {
	AppInputGroup,
	AppInputGroupInput,
	AppTextarea,
} from "#/client/shared/components/app-input-group";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { AppPopoverContent } from "#/client/shared/components/app-popover";
import { AppToggleGroupItem } from "#/client/shared/components/app-toggle-group";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Card,
	CardContent,
	CardHeader,
	CardTitle,
} from "#/client/shared/shadcn/components/ui/card";
import { Field } from "#/client/shared/shadcn/components/ui/field";
import {
	InputGroupAddon,
	InputGroupText,
} from "#/client/shared/shadcn/components/ui/input-group";
import {
	Popover,
	PopoverDescription,
	PopoverHeader,
	PopoverTitle,
	PopoverTrigger,
} from "#/client/shared/shadcn/components/ui/popover";
import { ToggleGroup } from "#/client/shared/shadcn/components/ui/toggle-group";

export function AppointmentSelectedServicesList() {
	const {
		items,
		totalDurationMinutes,
		isDisabled,
		headerAction,
		durationExceedsSlotNotice,
		editingServiceId,
		presetOptions,
		activePresetValue,
		draftDurationText,
		draftNotes,
		draftNotesLength,
		isNotesOverLimit,
		durationError,
		notesError,
		handlePopoverOpenChange,
		handleDraftDurationChange,
		handlePresetChange,
		handleDraftNotesChange,
		handleResetDraftToDefault,
		handleClosePopover,
		handleApplyDraft,
		handleRemoveItem,
	} = useAppointmentSelectedServicesList();

	if (items.length === 0) return null;

	return (
		<div className="flex flex-col gap-3">
			<Card size="sm" className="min-w-0 gap-3 rounded-2xl py-4 shadow-none">
				<CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 px-4">
					<CardTitle className="text-sm font-semibold">
						บริการที่เลือก ({items.length})
					</CardTitle>
					<div className="flex flex-wrap items-center gap-2">
						<Badge variant="secondary" className="tabular-nums">
							รวม {totalDurationMinutes} นาที
						</Badge>
						{headerAction ? (
							<Button
								type="button"
								variant="ghost"
								size="xs"
								disabled={isDisabled}
								onClick={headerAction.onClick}
							>
								<RotateCcw aria-hidden="true" />
								<span>{headerAction.label}</span>
							</Button>
						) : null}
					</div>
				</CardHeader>

				<CardContent className="flex flex-col gap-2 px-4">
					{items.map((item) => {
						const isPopoverOpen = editingServiceId === item.serviceCatalogId;
						const isCustomDuration =
							item.durationMinutes !== item.defaultDurationMinutes;
						const trimmedNotes = item.notes.trim();
						const durationInputId = `service-duration-${item.serviceCatalogId}`;
						const durationErrorId = `service-duration-error-${item.serviceCatalogId}`;
						const notesInputId = `service-notes-${item.serviceCatalogId}`;
						const notesErrorId = `service-notes-error-${item.serviceCatalogId}`;

						return (
							<div
								key={item.serviceCatalogId}
								className="flex min-w-0 items-start justify-between gap-2 rounded-xl bg-muted/50 px-3 py-2"
							>
								<div className="flex min-w-0 flex-1 flex-col gap-1">
									<div className="flex flex-wrap items-center gap-2">
										<span className="truncate text-sm font-medium text-foreground">
											{item.serviceName}
										</span>
										{isCustomDuration ? <InfoBadge>ปรับเวลา</InfoBadge> : null}
									</div>
									<span className="truncate text-xs text-muted-foreground tabular-nums">
										{item.categoryName} · {item.durationMinutes} นาที
									</span>
									{trimmedNotes ? (
										<p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
											หมายเหตุ: {trimmedNotes}
										</p>
									) : null}
								</div>

								<div className="flex shrink-0 items-center gap-1">
									<Popover
										open={isPopoverOpen}
										onOpenChange={(nextOpen) =>
											handlePopoverOpenChange(item.serviceCatalogId, nextOpen)
										}
									>
										<PopoverTrigger
											render={
												<Button
													type="button"
													variant="ghost"
													size="icon-xs"
													disabled={isDisabled}
													aria-label={`แก้ไขระยะเวลาและหมายเหตุของบริการ ${item.serviceName}`}
												/>
											}
										>
											<Pencil aria-hidden="true" />
										</PopoverTrigger>

										<AppPopoverContent
											align="end"
											side="bottom"
											className="flex w-80 flex-col gap-4 sm:w-96"
										>
											<PopoverHeader>
												<PopoverTitle className="text-sm font-semibold text-foreground">
													ปรับรายละเอียดบริการ
												</PopoverTitle>
												<PopoverDescription className="text-xs leading-relaxed">
													{item.serviceName} (มาตรฐาน{" "}
													{item.defaultDurationMinutes} นาที)
												</PopoverDescription>
											</PopoverHeader>

											<Field
												data-invalid={Boolean(durationError)}
												className="gap-2"
											>
												<AppFieldLabel htmlFor={durationInputId}>
													ระยะเวลาบริการ (นาที) *
												</AppFieldLabel>

												<ToggleGroup
													multiple={false}
													size="sm"
													value={activePresetValue ? [activePresetValue] : []}
													onValueChange={handlePresetChange}
													className="flex flex-wrap gap-1"
												>
													{presetOptions.map((preset) => (
														<AppToggleGroupItem
															key={preset.value}
															value={preset.value}
															className="px-2 tabular-nums"
														>
															<span>{preset.label}</span>
														</AppToggleGroupItem>
													))}
												</ToggleGroup>

												<AppInputGroup>
													<AppInputGroupInput
														id={durationInputId}
														type="number"
														inputMode="numeric"
														min={SERVICE_DURATION_MIN_MINUTES}
														max={SERVICE_DURATION_MAX_MINUTES}
														value={draftDurationText}
														aria-invalid={Boolean(durationError)}
														aria-describedby={
															durationError ? durationErrorId : undefined
														}
														onChange={(event) =>
															handleDraftDurationChange(event.target.value)
														}
													/>
													<InputGroupAddon align="inline-end">
														<InputGroupText>นาที</InputGroupText>
													</InputGroupAddon>
												</AppInputGroup>

												{durationError ? (
													<AppFieldError id={durationErrorId}>
														{durationError}
													</AppFieldError>
												) : (
													<AppFieldDescription>
														ระบุได้ตั้งแต่ {SERVICE_DURATION_MIN_MINUTES} ถึง{" "}
														{SERVICE_DURATION_MAX_MINUTES} นาที
													</AppFieldDescription>
												)}
											</Field>

											<Field
												data-invalid={Boolean(notesError)}
												className="gap-2"
											>
												<div className="flex items-center justify-between gap-2">
													<AppFieldLabel htmlFor={notesInputId}>
														หมายเหตุเฉพาะบริการนี้
													</AppFieldLabel>
													<span
														className={
															isNotesOverLimit
																? "text-xs font-medium text-destructive tabular-nums"
																: "text-xs text-muted-foreground tabular-nums"
														}
													>
														{draftNotesLength}/{SERVICE_NOTES_MAX_LENGTH}
													</span>
												</div>

												<AppTextarea
													id={notesInputId}
													rows={3}
													value={draftNotes}
													aria-invalid={Boolean(notesError)}
													aria-describedby={
														notesError ? notesErrorId : undefined
													}
													placeholder="เช่น เตรียมยาชาเฉพาะที่ หรืองดสัมผัสแผลเดิม..."
													onChange={(event) =>
														handleDraftNotesChange(event.target.value)
													}
												/>

												{notesError ? (
													<AppFieldError id={notesErrorId}>
														{notesError}
													</AppFieldError>
												) : null}
											</Field>

											<div className="flex flex-wrap items-center justify-between gap-2">
												<Button
													type="button"
													variant="ghost"
													size="sm"
													onClick={handleResetDraftToDefault}
												>
													<RotateCcw aria-hidden="true" />
													<span>คืนค่าเริ่มต้น</span>
												</Button>
												<div className="flex items-center gap-2">
													<Button
														type="button"
														variant="ghost"
														className={BUTTON_TRANSLUCENT_HOVER}
														size="sm"
														onClick={handleClosePopover}
													>
														ยกเลิก
													</Button>
													<Button
														type="button"
														variant="default"
														size="sm"
														onClick={handleApplyDraft}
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
										disabled={isDisabled}
										aria-label={`ลบบริการ ${item.serviceName}`}
										onClick={() => handleRemoveItem(item.serviceCatalogId)}
									>
										<X aria-hidden="true" />
									</Button>
								</div>
							</div>
						);
					})}
				</CardContent>
			</Card>

			{durationExceedsSlotNotice ? (
				<AppAlert
					alertType="warning"
					title="เวลารวมบริการเกินระยะเวลาสล็อตเดิม"
					description={durationExceedsSlotNotice}
				/>
			) : null}
		</div>
	);
}
