import { Clock, Flag, FlagOff, Loader2, Pencil, Save, X } from "lucide-react";
import {
	AppFieldDescription,
	AppFieldError,
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import {
	AppSelectContent,
	AppSelectTrigger,
} from "#/client/shared/components/app-select";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Empty,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "#/client/shared/shadcn/components/ui/empty";
import { Item } from "#/client/shared/shadcn/components/ui/item";
import {
	Select,
	SelectGroup,
	SelectItem,
	SelectValue,
} from "#/client/shared/shadcn/components/ui/select";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";
import { useBusinessHoursTable } from "../hooks/use-business-hours-table";

export function BusinessHours() {
	const {
		rows,
		editingDayOfWeek,
		draft,
		validationError,
		isPending,
		timeItems,
		weekdayLabels,
		handleStartEdit,
		handleCancelEdit,
		handleDraftOpenTimeChange,
		handleDraftCloseTimeChange,
		handleToggleDraftFlag,
		handleSaveEdit,
	} = useBusinessHoursTable();

	return (
		<div className="flex w-full flex-col gap-4">
			<AppFieldSet>
				<AppFieldLegend className="flex items-center gap-2">
					<Clock className="size-4" />
					<span>ตั้งค่าเวลาทำการ</span>
				</AppFieldLegend>

				<div className="flex flex-col gap-4">
					<AppFieldDescription className="text-xs leading-relaxed">
						กดปุ่มแก้ไขด้านขวาของแต่ละวันเพื่อปรับเวลาเปิด–ปิดหรือสลับวันหยุดประจำสัปดาห์
						(ส่งผลกับระบบนัดหมายทันที)
					</AppFieldDescription>

					{rows.length === 0 ? (
						<Empty className="py-8">
							<EmptyHeader>
								<EmptyMedia variant="icon">
									<Clock aria-hidden="true" />
								</EmptyMedia>
								<EmptyTitle className="text-sm font-semibold">
									ยังไม่มีข้อมูลเวลาทำการในระบบ
								</EmptyTitle>
								<EmptyDescription className="text-xs leading-relaxed">
									กรุณาตรวจสอบการตั้งค่าข้อมูลเริ่มต้น (seed) ของเวลาทำการคลินิก
									แล้วรีเฟรชหน้านี้อีกครั้ง
								</EmptyDescription>
							</EmptyHeader>
						</Empty>
					) : (
						<>
							<div className="hidden md:grid md:grid-cols-12 md:gap-4">
								<div className="col-start-3 col-end-7 text-center text-sm font-semibold">
									เวลาเปิด
								</div>
								<div className="col-start-7 col-end-11 text-center text-sm font-semibold">
									เวลาปิด
								</div>
							</div>

							<div className="flex flex-col gap-4">
								{rows.map((row, index) => {
									const dayLabel =
										weekdayLabels[row.dayOfWeek] ?? `วันที่ ${row.dayOfWeek}`;
									const isEditing =
										editingDayOfWeek === row.dayOfWeek && draft !== null;
									const currentOpenTime = isEditing
										? draft.openTime
										: row.openTime;
									const currentCloseTime = isEditing
										? draft.closeTime
										: row.closeTime;
									const currentIsOpen = isEditing ? draft.isOpen : row.isOpen;

									return (
										<div
											key={row.businessHourId}
											className="flex flex-col gap-2"
										>
											{index > 0 && <Separator className="md:hidden" />}

											<div className="flex flex-col gap-3 md:grid md:grid-cols-12 md:items-center md:gap-4">
												<div className="flex items-center justify-between gap-2 md:contents">
													<div className="text-sm font-semibold md:col-start-1 md:col-end-3">
														{dayLabel}
													</div>

													<div className="flex items-center gap-2 md:order-last md:col-start-11 md:col-end-13">
														{!isEditing ? (
															<Button
																type="button"
																size="icon-sm"
																variant="ghost"
																className={BUTTON_TRANSLUCENT_HOVER}
																disabled={isPending}
																aria-label={`แก้ไขเวลาทำการ${dayLabel}`}
																title="แก้ไขเวลาทำการ"
																onClick={() => handleStartEdit(row)}
															>
																<Pencil />
															</Button>
														) : (
															<>
																<Button
																	type="button"
																	size="icon-sm"
																	variant="ghost"
																	className={BUTTON_TRANSLUCENT_HOVER}
																	disabled={isPending}
																	aria-label={
																		currentIsOpen
																			? `เปิดทำการ${dayLabel} — กดเพื่อตั้งเป็นปิดทำการ`
																			: `ปิดทำการ${dayLabel} — กดเพื่อตั้งเป็นเปิดทำการ`
																	}
																	title={
																		currentIsOpen
																			? "เปิดทำการ (กดเพื่อเปลี่ยนเป็นปิดทำการ)"
																			: "ปิดทำการ (กดเพื่อเปลี่ยนเป็นเปิดทำการ)"
																	}
																	onClick={handleToggleDraftFlag}
																>
																	{currentIsOpen ? <Flag /> : <FlagOff />}
																</Button>
																<Button
																	type="button"
																	size="icon-sm"
																	variant="ghost"
																	className={BUTTON_TRANSLUCENT_HOVER}
																	disabled={isPending}
																	aria-label={`บันทึกเวลาทำการ${dayLabel}`}
																	title="บันทึก"
																	onClick={() => void handleSaveEdit(row)}
																>
																	{isPending ? (
																		<Loader2 className="animate-spin" />
																	) : (
																		<Save />
																	)}
																</Button>
																<Button
																	type="button"
																	size="icon-sm"
																	variant="ghost"
																	className={BUTTON_TRANSLUCENT_HOVER}
																	disabled={isPending}
																	aria-label="ยกเลิกการแก้ไข"
																	title="ยกเลิก"
																	onClick={handleCancelEdit}
																>
																	<X />
																</Button>
															</>
														)}
													</div>
												</div>

												{currentIsOpen ? (
													<div className="grid grid-cols-2 gap-2 md:contents">
														<div className="md:col-start-3 md:col-end-7">
															<Select
																items={timeItems}
																value={currentOpenTime}
																onValueChange={handleDraftOpenTimeChange}
																disabled={!isEditing || isPending}
															>
																<AppSelectTrigger
																	className="w-full"
																	aria-label={`เวลาเปิด${dayLabel}`}
																>
																	<SelectValue />
																</AppSelectTrigger>
																<AppSelectContent className="max-h-64">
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
														</div>

														<div className="md:col-start-7 md:col-end-11">
															<Select
																items={timeItems}
																value={currentCloseTime}
																onValueChange={handleDraftCloseTimeChange}
																disabled={!isEditing || isPending}
															>
																<AppSelectTrigger
																	className="w-full"
																	aria-label={`เวลาปิด${dayLabel}`}
																>
																	<SelectValue />
																</AppSelectTrigger>
																<AppSelectContent className="max-h-64">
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
														</div>
													</div>
												) : (
													<div className="md:col-start-3 md:col-end-11">
														<Item
															variant="muted"
															size="xs"
															className="justify-center gap-2 px-4 py-2"
														>
															<FlagOff className="size-4 text-muted-foreground" />
															<span className="text-sm font-medium text-muted-foreground">
																{isEditing
																	? `ปิดทำการ (คงเวลาเดิม ${row.openTime}–${row.closeTime} น. ไว้)`
																	: "ปิดทำการ"}
															</span>
														</Item>
													</div>
												)}
											</div>

											{isEditing && validationError && (
												<div className="md:grid md:grid-cols-12 md:gap-4">
													<div className="md:col-start-3 md:col-end-11">
														<AppFieldError>{validationError}</AppFieldError>
													</div>
												</div>
											)}
										</div>
									);
								})}
							</div>
						</>
					)}
				</div>
			</AppFieldSet>
		</div>
	);
}
