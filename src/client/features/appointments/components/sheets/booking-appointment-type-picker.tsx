import { cn } from "cn";
import { useBookingAppointmentType } from "#/client/features/appointments/hooks/use-booking-appointment-type";
import {
	AppFieldDescription,
	AppFieldLabel,
} from "#/client/shared/components/app-field";
import {
	AppSelectContent,
	AppSelectTrigger,
} from "#/client/shared/components/app-select";
import { AppToggleGroupItem } from "#/client/shared/components/app-toggle-group";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";
import { Field } from "#/client/shared/shadcn/components/ui/field";
import {
	Select,
	SelectGroup,
	SelectItem,
	SelectValue,
} from "#/client/shared/shadcn/components/ui/select";
import { ToggleGroup } from "#/client/shared/shadcn/components/ui/toggle-group";

export function BookingAppointmentTypePicker() {
	const {
		hasDraft,
		currentType,
		currentVisual,
		frequentOptions,
		otherOptions,
		isOtherSelected,
		handleFrequentGroupChange,
		handleOtherSelectChange,
	} = useBookingAppointmentType();

	if (!hasDraft) return null;

	return (
		<Field className="gap-2">
			<div className="flex flex-wrap items-center justify-between gap-2">
				<AppFieldLabel htmlFor="booking-other-appointment-type">
					ประเภทการนัดหมาย
				</AppFieldLabel>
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

			<ToggleGroup
				value={isOtherSelected ? [] : [currentType]}
				onValueChange={handleFrequentGroupChange}
				spacing={2}
				className="grid w-full grid-cols-1 gap-2 sm:grid-cols-2"
			>
				{frequentOptions.map((option) => (
					<AppToggleGroupItem
						key={option.value}
						value={option.value}
						className="h-auto min-h-10 w-full justify-start py-2 text-sm"
					>
						<span
							className={cn(
								"size-2 shrink-0 rounded-full",
								option.badgeDotClass,
							)}
							aria-hidden="true"
						/>
						<span className="truncate">{option.label}</span>
					</AppToggleGroupItem>
				))}
			</ToggleGroup>

			<Select
				items={otherOptions}
				value={isOtherSelected ? currentType : null}
				onValueChange={handleOtherSelectChange}
			>
				<AppSelectTrigger
					id="booking-other-appointment-type"
					className="min-h-10 w-full"
				>
					<SelectValue placeholder="ประเภทอื่น ๆ (ผ่าตัด / ทันตกรรม / รักษาต่อเนื่อง / แล็บ...)" />
				</AppSelectTrigger>
				<AppSelectContent>
					<SelectGroup>
						{otherOptions.map((option) => (
							<SelectItem key={option.value} value={option.value}>
								<span
									className={cn(
										"size-2 shrink-0 rounded-full",
										option.badgeDotClass,
									)}
									aria-hidden="true"
								/>
								<span>{option.label}</span>
							</SelectItem>
						))}
					</SelectGroup>
				</AppSelectContent>
			</Select>

			<AppFieldDescription>
				ใช้กำหนดสีและหมวดหลักบนปฏิทิน สามารถเพิ่มบริการข้ามหมวดร่วมในนัดเดียวกันได้
			</AppFieldDescription>
		</Field>
	);
}
