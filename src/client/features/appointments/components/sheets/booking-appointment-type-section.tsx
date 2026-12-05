import { cn } from "cn";
import {
	ArrowLeft,
	Check,
	ChevronsUpDown,
	MoreHorizontal,
	Search,
	Stethoscope,
} from "lucide-react";
import { useBookingAppointmentType } from "#/client/features/appointments/hooks/use-booking-appointment-type";
import {
	AppFieldDescription,
	AppFieldLabel,
	AppFieldLegend,
	AppFieldSet,
	AppFieldTitle,
} from "#/client/shared/components/app-field";
import {
	AppInputGroup,
	AppInputGroupInput,
} from "#/client/shared/components/app-input-group";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { Field } from "#/client/shared/shadcn/components/ui/field";
import { InputGroupAddon } from "#/client/shared/shadcn/components/ui/input-group";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "#/client/shared/shadcn/components/ui/popover";
import {
	RadioGroup,
	RadioGroupItem,
} from "#/client/shared/shadcn/components/ui/radio-group";

export function BookingAppointmentTypeSection() {
	const {
		hasDraft,
		currentType,
		currentVisual,
		currentIcon: CurrentIcon,
		frequentOptions,
		filteredOtherOptions,
		isOtherSelected,
		isOtherMode,
		isOtherPopoverOpen,
		setIsOtherPopoverOpen,
		otherSearchQuery,
		handleOtherSearchChange,
		selectedOtherLabel,
		handleRadioTypeChange,
		enterOtherMode,
		leaveOtherMode,
		selectOtherAppointmentType,
	} = useBookingAppointmentType();

	if (!hasDraft) return null;

	return (
		<AppFieldSet className="gap-4" data-booking-section="appointment-type">
			<div className="flex flex-wrap items-center justify-between gap-2">
				<AppFieldLegend className="mb-0 flex items-center gap-2">
					<Stethoscope className="size-4 text-primary" aria-hidden="true" />
					<span>ประเภทการนัดหมาย</span>
				</AppFieldLegend>
				<Badge variant="outline" className="gap-2">
					<span
						className={cn(
							"size-2 shrink-0 rounded-full",
							currentVisual.badgeDotClass,
						)}
						aria-hidden="true"
					/>
					<span>{currentVisual.label}</span>
				</Badge>
			</div>

			{!isOtherMode ? (
				<div className="flex flex-col gap-2">
					<RadioGroup
						value={isOtherSelected ? "" : currentType}
						onValueChange={handleRadioTypeChange}
						className="grid grid-cols-1 gap-2 sm:grid-cols-2"
					>
						{frequentOptions.map((option) => {
							const IconComponent = option.icon;

							return (
								<AppFieldLabel
									key={option.value}
									htmlFor={option.id}
									className="min-h-16 cursor-pointer justify-center"
								>
									<Field
										orientation="horizontal"
										className="min-h-11 w-full items-center justify-between gap-2 px-4! py-2!"
									>
										<div className="flex min-w-0 items-center gap-2">
											<div
												className={cn(
													"flex size-8 shrink-0 items-center justify-center rounded-full transition-colors",
													option.isSelected
														? "bg-primary text-primary-foreground"
														: "bg-muted text-muted-foreground",
												)}
											>
												<IconComponent className="size-4" aria-hidden="true" />
											</div>
											<AppFieldTitle className="text-sm leading-relaxed font-medium text-foreground">
												{option.label}
											</AppFieldTitle>
										</div>
										<RadioGroupItem value={option.value} id={option.id} />
									</Field>
								</AppFieldLabel>
							);
						})}
					</RadioGroup>

					<Button
						type="button"
						variant="outline"
						onClick={enterOtherMode}
						className="h-auto min-h-14 w-full justify-between gap-2 px-4 py-2 text-sm font-medium"
					>
						<span className="flex min-w-0 items-center gap-2">
							<span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
								<MoreHorizontal className="size-4" aria-hidden="true" />
							</span>
							<span className="truncate">
								ประเภทอื่น ๆ (ผ่าตัด / ทันตกรรม / รักษาต่อเนื่อง / แล็บ...)
							</span>
						</span>
						<ChevronsUpDown
							className="size-4 shrink-0 text-muted-foreground"
							aria-hidden="true"
						/>
					</Button>
				</div>
			) : (
				<div className="flex flex-col gap-4">
					<div className="flex flex-wrap items-center justify-between gap-2">
						<Button
							type="button"
							variant="ghost"
							size="sm"
							onClick={leaveOtherMode}
							className="gap-2"
						>
							<ArrowLeft className="size-4" aria-hidden="true" />
							<span>กลับไปเลือกประเภทหลัก</span>
						</Button>
					</div>

					<Popover
						open={isOtherPopoverOpen}
						onOpenChange={setIsOtherPopoverOpen}
					>
						<PopoverTrigger
							render={
								<Button
									type="button"
									variant="outline"
									className="h-auto min-h-14 w-full justify-between gap-2 px-4 py-2 text-sm font-medium"
								/>
							}
						>
							<span className="flex min-w-0 items-center gap-2">
								<span
									className={cn(
										"flex size-8 shrink-0 items-center justify-center rounded-full transition-colors",
										isOtherSelected
											? "bg-primary text-primary-foreground"
											: "bg-muted text-muted-foreground",
									)}
								>
									<CurrentIcon className="size-4" aria-hidden="true" />
								</span>
								<span className="truncate">
									{selectedOtherLabel ?? "เลือกประเภทการนัดหมายอื่น ๆ..."}
								</span>
							</span>
							<ChevronsUpDown
								className="size-4 shrink-0 text-muted-foreground"
								aria-hidden="true"
							/>
						</PopoverTrigger>
						<PopoverContent
							align="start"
							className="w-[var(--anchor-width)] min-w-72 p-0"
						>
							<div className="flex flex-col gap-2 p-2">
								<AppInputGroup>
									<InputGroupAddon>
										<Search className="size-4" aria-hidden="true" />
									</InputGroupAddon>
									<AppInputGroupInput
										value={otherSearchQuery}
										onChange={handleOtherSearchChange}
										placeholder="ค้นหาประเภทการนัดหมาย..."
										className="text-sm"
									/>
								</AppInputGroup>

								<div className="flex max-h-64 flex-col gap-2 overflow-y-auto py-2">
									{filteredOtherOptions.length === 0 ? (
										<p className="px-4 py-4 text-center text-sm text-muted-foreground">
											ไม่พบประเภทที่ตรงกับคำค้นหา
										</p>
									) : (
										filteredOtherOptions.map((option) => {
											const IconComponent = option.icon;
											return (
												<Button
													key={option.value}
													type="button"
													variant={option.isSelected ? "secondary" : "ghost"}
													onClick={() =>
														selectOtherAppointmentType(option.value)
													}
													className="h-auto min-h-11 w-full justify-between gap-2 px-4 py-2 text-sm font-medium"
												>
													<span className="flex min-w-0 items-center gap-2">
														<span
															className={cn(
																"flex size-8 shrink-0 items-center justify-center rounded-full",
																option.isSelected
																	? "bg-primary text-primary-foreground"
																	: "bg-muted text-muted-foreground",
															)}
														>
															<IconComponent
																className="size-4"
																aria-hidden="true"
															/>
														</span>
														<span className="truncate">{option.label}</span>
													</span>
													{option.isSelected ? (
														<Check
															className="size-4 shrink-0 text-primary"
															aria-hidden="true"
														/>
													) : null}
												</Button>
											);
										})
									)}
								</div>
							</div>
						</PopoverContent>
					</Popover>
				</div>
			)}

			<AppFieldDescription className="text-xs leading-relaxed">
				ประเภทการนัดหมายจะใช้จัดสีบนตารางนัด และกรองหมวดบริการแนะนำให้อัตโนมัติ
			</AppFieldDescription>
		</AppFieldSet>
	);
}
