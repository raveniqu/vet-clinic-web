import { cn } from "cn";
import type { LucideIcon } from "lucide-react";
import {
	CheckCircle2,
	Globe,
	MessageCircle,
	Phone,
	Share2,
	Store,
} from "lucide-react";
import { useAppointmentNewFieldChannel } from "#/client/features/appointments/hooks/appointment/use-appointment-new-field-channel";
import {
	AppFieldDescription,
	AppFieldLabel,
	AppFieldLegend,
	AppFieldSet,
	AppFieldTitle,
} from "#/client/shared/components/app-field";
import { Field } from "#/client/shared/shadcn/components/ui/field";
import {
	RadioGroup,
	RadioGroupItem,
} from "#/client/shared/shadcn/components/ui/radio-group";
import { Switch } from "#/client/shared/shadcn/components/ui/switch";
import type { AppointmentBookingChannelDto } from "#/shared/schemas/appointments/appointment-enums.schema";

const CHANNEL_ICONS: Record<AppointmentBookingChannelDto, LucideIcon> = {
	COUNTER: Store,
	PHONE: Phone,
	LINE_OA: MessageCircle,
	OTHER: Globe,
};

export function AppointmentNewFieldChannel() {
	const {
		hasDraft,
		bookingChannel,
		channelOptions,
		confirmImmediately,
		handleChannelChange,
		handleConfirmImmediatelyChange,
	} = useAppointmentNewFieldChannel();

	if (!hasDraft) return null;

	return (
		<AppFieldSet className="gap-4">
			<AppFieldLegend>
				<Share2 />
				<span>ช่องทางที่นัดหมายเข้ามา</span>
			</AppFieldLegend>

			<RadioGroup
				value={bookingChannel}
				onValueChange={(value) =>
					handleChannelChange(value as AppointmentBookingChannelDto)
				}
				className="grid grid-cols-1 gap-2 sm:grid-cols-2"
			>
				{channelOptions.map((option) => {
					const isSelected = bookingChannel === option.value;
					const IconComponent = CHANNEL_ICONS[option.value];
					const inputId = `appointment-channel-${option.value}`;

					return (
						<AppFieldLabel
							key={option.value}
							htmlFor={inputId}
							className="min-h-14 cursor-pointer justify-center"
						>
							<Field
								orientation="horizontal"
								className="w-full items-center justify-between gap-2 px-4 py-2"
							>
								<div className="flex min-w-0 items-center gap-2">
									<div
										className={cn(
											"flex size-8 shrink-0 items-center justify-center rounded-full transition-colors",
											isSelected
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
								<RadioGroupItem id={inputId} value={option.value} />
							</Field>
						</AppFieldLabel>
					);
				})}
			</RadioGroup>

			<div className="flex items-center justify-between gap-4 rounded-xl bg-muted/40 px-4 py-3">
				<div className="flex min-w-0 flex-col gap-1">
					<AppFieldLabel
						htmlFor="appointment-new-confirm-immediately"
						className="flex items-center gap-2"
					>
						<CheckCircle2
							className="size-4 shrink-0 text-primary"
							aria-hidden="true"
						/>
						<span>ยืนยันนัดหมายทันทีหลังบันทึก</span>
					</AppFieldLabel>
					<AppFieldDescription>
						เปิดเมื่อเจ้าของยืนยันวันเวลาแน่นอนแล้ว (ข้ามสถานะรอยืนยัน)
					</AppFieldDescription>
				</div>
				<Switch
					id="appointment-new-confirm-immediately"
					checked={confirmImmediately}
					onCheckedChange={handleConfirmImmediatelyChange}
				/>
			</div>
		</AppFieldSet>
	);
}
