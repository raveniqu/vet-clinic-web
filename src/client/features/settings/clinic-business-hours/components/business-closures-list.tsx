import {
	CalendarCheck,
	Calendar as CalendarIcon,
	Loader2,
	Pencil,
	Save,
	Trash2,
	X,
} from "lucide-react";
import { AppAlert } from "#/client/shared/components/app-alert";
import {
	GhostBadge,
	InfoBadge,
	NegativeBadge,
	SuccessBadge,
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
import {
	AppInput,
	AppTextarea,
} from "#/client/shared/components/app-input-group";
import {
	BUTTON_TRANSLUCENT_DESTRUCTIVE_HOVER,
	BUTTON_TRANSLUCENT_HOVER,
} from "#/client/shared/components/app-link";
import {
	AppPopoverContent,
	AppPopoverTrigger,
} from "#/client/shared/components/app-popover";
import {
	AppSelectContent,
	AppSelectTrigger,
} from "#/client/shared/components/app-select";
import {
	AppTabsList,
	AppTabsTrigger,
} from "#/client/shared/components/app-tabs";
import { AppToggleGroupItem } from "#/client/shared/components/app-toggle-group";
import { formatThaiShortDate } from "#/client/shared/helpers/formatters";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { Calendar } from "#/client/shared/shadcn/components/ui/calendar";
import { Checkbox } from "#/client/shared/shadcn/components/ui/checkbox";
import {
	Empty,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "#/client/shared/shadcn/components/ui/empty";
import {
	Field,
	FieldContent,
	FieldLabel,
} from "#/client/shared/shadcn/components/ui/field";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemGroup,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";
import { Popover } from "#/client/shared/shadcn/components/ui/popover";
import {
	Select,
	SelectGroup,
	SelectItem,
	SelectValue,
} from "#/client/shared/shadcn/components/ui/select";
import { Tabs, TabsContent } from "#/client/shared/shadcn/components/ui/tabs";
import { ToggleGroup } from "#/client/shared/shadcn/components/ui/toggle-group";
import type { ClinicClosureStatusDto } from "#/shared/schemas/core/core-enums.schema";
import {
	CLINIC_CLOSURE_NAME_MAX_LENGTH,
	CLINIC_CLOSURE_REASON_MAX_LENGTH,
} from "#/shared/schemas/core/core-enums.schema";
import {
	describeClosureSchedule,
	isoDateToCalendarDate,
} from "../helpers/clinic-business-hours.helper";
import { useBusinessClosuresList } from "../hooks/use-business-closures-list";

function renderClosureStatusBadge(
	status: ClinicClosureStatusDto,
	label: string,
) {
	switch (status) {
		case "ACTIVE":
			return <SuccessBadge>{label}</SuccessBadge>;
		case "SCHEDULED":
			return <InfoBadge>{label}</InfoBadge>;
		case "COMPLETED":
			return <GhostBadge>{label}</GhostBadge>;
		case "CANCELLED":
			return <NegativeBadge>{label}</NegativeBadge>;
	}
}

export function BusinessClosuresList() {
	const {
		visibleClosures,
		activeCount,
		closureFilter,
		editingClosureId,
		editValues,
		editErrors,
		editSubmitError,
		editYearlyPreview,
		isEditStartOpen,
		isEditEndOpen,
		isUpdatePending,
		filterOptions,
		typeOptions,
		typeLabels,
		statusLabels,
		frequencyOptions,
		timeItems,
		setIsEditStartOpen,
		setIsEditEndOpen,
		handleFilterChange,
		handleStartEditClosure,
		handleCancelEditClosure,
		handleEditTypeChange,
		handleEditNameChange,
		handleEditReasonChange,
		handleEditStartDateSelect,
		handleEditEndDateSelect,
		handleEditFrequencyChange,
		handleEditAllDayChange,
		handleEditStartTimeChange,
		handleEditEndTimeChange,
		handleSaveEditClosure,
		handleRequestCancelClosure,
	} = useBusinessClosuresList();

	return (
		<Tabs
			value={closureFilter}
			onValueChange={handleFilterChange}
			className="w-full"
		>
			<AppCard>
				<AppCardHeader className="flex flex-col gap-3 sm:grid">
					<AppCardTitle>
						<CalendarCheck className="size-4 text-primary" />
						<span>รายการวันหยุด</span>
						<GhostBadge>{activeCount} รายการที่ใช้งาน</GhostBadge>
					</AppCardTitle>
					<AppCardDescription>
						ตรวจสอบ แก้ไขแบบ Inline หรือยกเลิกรายการวันหยุดของคลินิก
					</AppCardDescription>
					<AppCardAction className="ml-0 sm:ml-auto">
						<AppTabsList>
							{filterOptions.map((option) => (
								<AppTabsTrigger key={option.value} value={option.value}>
									{option.label}
								</AppTabsTrigger>
							))}
						</AppTabsList>
					</AppCardAction>
				</AppCardHeader>

				<AppCardContent>
					<TabsContent value={closureFilter}>
						{visibleClosures.length === 0 ? (
							<Empty>
								<EmptyHeader>
									<EmptyMedia variant="icon">
										<CalendarCheck className="size-6" />
									</EmptyMedia>
									<EmptyTitle>ไม่พบรายการวันหยุดในตัวกรองที่เลือก</EmptyTitle>
									<EmptyDescription className="text-sm leading-relaxed">
										สามารถเพิ่มวันหยุดใหม่จากฟอร์มด้านบน หรือเปลี่ยนตัวกรองเป็น "ทั้งหมด"
										เพื่อดูรายการที่ผ่านมาหรือยกเลิกแล้ว
									</EmptyDescription>
								</EmptyHeader>
							</Empty>
						) : (
							<ItemGroup className="gap-3">
								{visibleClosures.map((closure) => {
									const isEditing =
										editingClosureId === closure.closureId &&
										editValues !== null;
									const canModify =
										closure.status === "ACTIVE" ||
										closure.status === "SCHEDULED";

									if (isEditing && editValues !== null) {
										const editStartDateObj = isoDateToCalendarDate(
											editValues.startDate,
										);
										const editEndDateObj = isoDateToCalendarDate(
											editValues.endDate,
										);

										return (
											<Item
												key={closure.closureId}
												variant="outline"
												className="flex-col items-stretch gap-4 bg-muted/20 p-4"
											>
												<form
													onSubmit={(event) =>
														void handleSaveEditClosure(event, closure.closureId)
													}
													className="flex w-full flex-col gap-4"
												>
													<div className="flex flex-wrap items-center justify-between gap-2">
														<span className="text-sm font-semibold">
															แก้ไขวันหยุด: {closure.closureName}
														</span>
														<InfoBadge>โหมดแก้ไขเฉพาะแถว</InfoBadge>
													</div>

													<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
														<Field className="gap-1">
															<AppFieldLabel
																htmlFor={`edit-closure-type-${closure.closureId}`}
															>
																ประเภท
															</AppFieldLabel>
															<Select
																items={typeOptions}
																value={editValues.closureType}
																onValueChange={handleEditTypeChange}
																disabled={isUpdatePending}
															>
																<AppSelectTrigger
																	id={`edit-closure-type-${closure.closureId}`}
																	className="w-full"
																>
																	<SelectValue />
																</AppSelectTrigger>
																<AppSelectContent align="start">
																	<SelectGroup>
																		{typeOptions.map((item) => (
																			<SelectItem
																				key={item.value}
																				value={item.value}
																			>
																				{item.label}
																			</SelectItem>
																		))}
																	</SelectGroup>
																</AppSelectContent>
															</Select>
														</Field>

														<Field
															data-invalid={Boolean(editErrors.closureName)}
															className="gap-1"
														>
															<AppFieldLabel
																htmlFor={`edit-closure-name-${closure.closureId}`}
															>
																ชื่อวันหยุด
															</AppFieldLabel>
															<AppInput
																id={`edit-closure-name-${closure.closureId}`}
																value={editValues.closureName}
																onChange={handleEditNameChange}
																maxLength={CLINIC_CLOSURE_NAME_MAX_LENGTH}
																disabled={isUpdatePending}
																aria-invalid={Boolean(editErrors.closureName)}
															/>
															{editErrors.closureName && (
																<AppFieldError>
																	{editErrors.closureName}
																</AppFieldError>
															)}
														</Field>
													</div>

													<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
														<Field className="gap-1">
															<AppFieldLabel>วันที่เริ่ม</AppFieldLabel>
															<Popover
																open={isEditStartOpen}
																onOpenChange={setIsEditStartOpen}
															>
																<AppPopoverTrigger
																	render={
																		<Button
																			type="button"
																			variant="ghost"
																			disabled={isUpdatePending}
																			className="w-full justify-start font-normal tabular-nums"
																		/>
																	}
																>
																	<CalendarIcon data-icon="inline-start" />
																	<span>
																		{formatThaiShortDate(editValues.startDate)}
																	</span>
																</AppPopoverTrigger>
																<AppPopoverContent
																	align="start"
																	className="w-auto p-0"
																>
																	<Calendar
																		mode="single"
																		selected={editStartDateObj}
																		defaultMonth={editStartDateObj}
																		onSelect={handleEditStartDateSelect}
																	/>
																</AppPopoverContent>
															</Popover>
															{editErrors.startDate && (
																<AppFieldError>
																	{editErrors.startDate}
																</AppFieldError>
															)}
														</Field>

														<Field className="gap-1">
															<AppFieldLabel>ถึงวันที่</AppFieldLabel>
															<Popover
																open={isEditEndOpen}
																onOpenChange={setIsEditEndOpen}
															>
																<AppPopoverTrigger
																	render={
																		<Button
																			type="button"
																			variant="ghost"
																			disabled={isUpdatePending}
																			className="w-full justify-start font-normal tabular-nums"
																		/>
																	}
																>
																	<CalendarIcon data-icon="inline-start" />
																	<span>
																		{formatThaiShortDate(editValues.endDate)}
																	</span>
																</AppPopoverTrigger>
																<AppPopoverContent
																	align="start"
																	className="w-auto p-0"
																>
																	<Calendar
																		mode="single"
																		selected={editEndDateObj}
																		defaultMonth={
																			editEndDateObj ?? editStartDateObj
																		}
																		onSelect={handleEditEndDateSelect}
																	/>
																</AppPopoverContent>
															</Popover>
															{editErrors.endDate && (
																<AppFieldError>
																	{editErrors.endDate}
																</AppFieldError>
															)}
														</Field>
													</div>

													<div className="flex flex-col gap-3">
														<Field orientation="horizontal">
															<Checkbox
																id={`edit-closure-all-day-${closure.closureId}`}
																checked={editValues.isAllDay}
																onCheckedChange={handleEditAllDayChange}
																disabled={isUpdatePending}
															/>
															<FieldContent className="gap-1">
																<FieldLabel
																	htmlFor={`edit-closure-all-day-${closure.closureId}`}
																	className="cursor-pointer text-sm leading-snug font-medium"
																>
																	ปิดตลอดทั้งวัน (00:00–23:59 น.)
																</FieldLabel>
															</FieldContent>
														</Field>

														{!editValues.isAllDay && (
															<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
																<Field className="gap-1">
																	<AppFieldLabel>เวลาเริ่มปิด</AppFieldLabel>
																	<Select
																		items={timeItems}
																		value={editValues.startTime}
																		onValueChange={handleEditStartTimeChange}
																		disabled={isUpdatePending}
																	>
																		<AppSelectTrigger className="w-full">
																			<SelectValue />
																		</AppSelectTrigger>
																		<AppSelectContent
																			align="start"
																			className="max-h-64"
																		>
																			<SelectGroup>
																				{timeItems.map((item) => (
																					<SelectItem
																						key={item.value}
																						value={item.value}
																					>
																						{item.label}
																					</SelectItem>
																				))}
																			</SelectGroup>
																		</AppSelectContent>
																	</Select>
																</Field>

																<Field className="gap-1">
																	<AppFieldLabel>เวลาสิ้นสุด</AppFieldLabel>
																	<Select
																		items={timeItems}
																		value={editValues.endTime}
																		onValueChange={handleEditEndTimeChange}
																		disabled={isUpdatePending}
																	>
																		<AppSelectTrigger className="w-full">
																			<SelectValue />
																		</AppSelectTrigger>
																		<AppSelectContent
																			align="start"
																			className="max-h-64"
																		>
																			<SelectGroup>
																				{timeItems.map((item) => (
																					<SelectItem
																						key={item.value}
																						value={item.value}
																					>
																						{item.label}
																					</SelectItem>
																				))}
																			</SelectGroup>
																		</AppSelectContent>
																	</Select>
																	{editErrors.endTime && (
																		<AppFieldError>
																			{editErrors.endTime}
																		</AppFieldError>
																	)}
																</Field>
															</div>
														)}
													</div>

													<Field className="gap-2">
														<AppFieldLabel>รูปแบบวันหยุด</AppFieldLabel>
														<ToggleGroup
															multiple={false}
															value={[editValues.frequencyMode]}
															onValueChange={handleEditFrequencyChange}
															disabled={isUpdatePending}
														>
															{frequencyOptions.map((option) => (
																<AppToggleGroupItem
																	key={option.value}
																	value={option.value}
																>
																	{option.label}
																</AppToggleGroupItem>
															))}
														</ToggleGroup>
														{editYearlyPreview && (
															<AppAlert
																alertType="info"
																title="ตั้งค่าทำซ้ำอัตโนมัติทุกปี"
																description={editYearlyPreview}
															/>
														)}
													</Field>

													<Field className="gap-1">
														<AppFieldLabel
															htmlFor={`edit-closure-reason-${closure.closureId}`}
														>
															หมายเหตุ
														</AppFieldLabel>
														<AppTextarea
															id={`edit-closure-reason-${closure.closureId}`}
															value={editValues.closureReason}
															onChange={handleEditReasonChange}
															maxLength={CLINIC_CLOSURE_REASON_MAX_LENGTH}
															rows={2}
															disabled={isUpdatePending}
														/>
														{editErrors.closureReason && (
															<AppFieldError>
																{editErrors.closureReason}
															</AppFieldError>
														)}
													</Field>

													{editSubmitError && (
														<AppAlert
															alertType="negative"
															title="ไม่สามารถบันทึกการแก้ไขได้"
															description={editSubmitError}
														/>
													)}

													<div className="flex flex-wrap items-center justify-end gap-2">
														<Button
															type="button"
															variant="ghost"
															size="sm"
															className={BUTTON_TRANSLUCENT_HOVER}
															disabled={isUpdatePending}
															onClick={handleCancelEditClosure}
														>
															<X data-icon="inline-start" />
															<span>ยกเลิก</span>
														</Button>
														<Button
															type="submit"
															variant="ghost"
															size="sm"
															className={BUTTON_TRANSLUCENT_HOVER}
															disabled={isUpdatePending}
														>
															{isUpdatePending ? (
																<Loader2
																	className="animate-spin"
																	data-icon="inline-start"
																/>
															) : (
																<Save data-icon="inline-start" />
															)}
															<span>บันทึก</span>
														</Button>
													</div>
												</form>
											</Item>
										);
									}

									return (
										<Item
											key={closure.closureId}
											className={`gap-4 px-4 py-3 shadow-sm inset-shadow-xs`}
										>
											<ItemContent className="gap-1">
												<div className="flex flex-wrap items-center gap-2">
													<ItemTitle className="font-semibold lg:text-base">
														{closure.closureName}
													</ItemTitle>
													{renderClosureStatusBadge(
														closure.status,
														statusLabels[closure.status],
													)}
													<GhostBadge>
														{typeLabels[closure.closureType]}
													</GhostBadge>
													{closure.isRecurring && <InfoBadge>ซ้ำทุกปี</InfoBadge>}
												</div>
												<ItemDescription className="text-xs leading-relaxed tabular-nums">
													{describeClosureSchedule(closure)}
												</ItemDescription>
												{closure.closureReason && (
													<p className="text-xs leading-relaxed text-muted-foreground">
														หมายเหตุ: {closure.closureReason}
													</p>
												)}
											</ItemContent>

											{canModify && (
												<ItemActions className="flex items-center gap-2">
													<Button
														type="button"
														size="icon-sm"
														variant="ghost"
														className={BUTTON_TRANSLUCENT_HOVER}
														aria-label={`แก้ไขวันหยุด ${closure.closureName}`}
														title="แก้ไขวันหยุด"
														onClick={() => handleStartEditClosure(closure)}
													>
														<Pencil />
													</Button>
													<Button
														type="button"
														size="icon-sm"
														variant="destructive"
														className={BUTTON_TRANSLUCENT_DESTRUCTIVE_HOVER}
														aria-label={`ยกเลิกวันหยุด ${closure.closureName}`}
														title="ยกเลิกวันหยุด"
														onClick={() => handleRequestCancelClosure(closure)}
													>
														<Trash2 />
													</Button>
												</ItemActions>
											)}
										</Item>
									);
								})}
							</ItemGroup>
						)}
					</TabsContent>
				</AppCardContent>
			</AppCard>
		</Tabs>
	);
}
