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
} from "#/client/shared/components/app-field";
import {
	AppRadioCard,
	AppRadioGroup,
} from "#/client/shared/components/app-radio-group";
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

			<AppRadioGroup
				value={bookingChannel}
				onValueChange={(value) =>
					handleChannelChange(value as AppointmentBookingChannelDto)
				}
				className="gap-2"
			>
				{channelOptions.map((option) => (
					<AppRadioCard
						key={option.value}
						value={option.value}
						title={option.label}
						icon={CHANNEL_ICONS[option.value]}
						className="min-h-14"
					/>
				))}
			</AppRadioGroup>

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
