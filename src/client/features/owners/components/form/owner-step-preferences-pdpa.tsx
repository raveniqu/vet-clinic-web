import { Settings2, ShieldCheck } from "lucide-react";
import { useOwnerPreferencesPdpaForm } from "#/client/features/owners/hooks/use-owner-preferences-pdpa-form";
import { ACQUISITION_CHANNEL_SELECT_ITEMS } from "#/client/features/owners/models/owner-form.model";
import {
	AppFieldDescription,
	AppFieldError,
	AppFieldLabel,
	AppFieldLegend,
	AppFieldSet,
	AppFieldTitle,
} from "#/client/shared/components/app-field";
import {
	AppSelectContent,
	AppSelectTrigger,
} from "#/client/shared/components/app-select";
import { Checkbox } from "#/client/shared/shadcn/components/ui/checkbox";
import {
	Field,
	FieldContent,
	FieldGroup,
} from "#/client/shared/shadcn/components/ui/field";
import {
	Select,
	SelectItem,
	SelectValue,
} from "#/client/shared/shadcn/components/ui/select";

export function OwnerStepPreferencesPdpa() {
	const {
		values,
		errors,
		handleAcquisitionChannelChange,
		handleAppointmentChange,
	} = useOwnerPreferencesPdpaForm();

	return (
		<div className="flex flex-col gap-8">
			<AppFieldSet>
				<AppFieldLegend>
					<Settings2 aria-hidden="true" />
					<span>ช่องทางที่รู้จักคลินิก</span>
				</AppFieldLegend>
				<FieldContent className="gap-4">
					<Field
						data-invalid={Boolean(errors.acquisitionChannel)}
						className="gap-2"
					>
						<AppFieldLabel htmlFor="owner-acquisition-channel">
							<span>รู้จักคลินิกจากช่องทางใด?</span>
							<span className="font-bold text-destructive">*</span>
						</AppFieldLabel>
						<Select
							value={values.acquisitionChannel}
							items={ACQUISITION_CHANNEL_SELECT_ITEMS}
							onValueChange={handleAcquisitionChannelChange}
						>
							<AppSelectTrigger
								id="owner-acquisition-channel"
								className="w-full gap-2"
								aria-invalid={Boolean(errors.acquisitionChannel)}
								aria-describedby={
									errors.acquisitionChannel
										? "owner-acquisition-channel-error"
										: undefined
								}
							>
								<SelectValue />
							</AppSelectTrigger>
							<AppSelectContent>
								{ACQUISITION_CHANNEL_SELECT_ITEMS.map((item) => (
									<SelectItem key={item.value} value={item.value}>
										{item.label}
									</SelectItem>
								))}
							</AppSelectContent>
						</Select>
						{errors.acquisitionChannel ? (
							<AppFieldError id="owner-acquisition-channel-error">
								{errors.acquisitionChannel}
							</AppFieldError>
						) : null}
					</Field>
				</FieldContent>
			</AppFieldSet>

			<AppFieldSet>
				<AppFieldLegend>
					<ShieldCheck aria-hidden="true" />
					<span>การคุ้มครองข้อมูลส่วนบุคคล</span>
				</AppFieldLegend>
				<FieldGroup className="gap-4">
					<Field
						orientation="horizontal"
						data-invalid={Boolean(errors.privacyPolicy)}
						className="min-h-11 items-start gap-3"
					>
						<Checkbox
							id="pdpa-privacy-policy"
							checked={values.privacyPolicy}
							disabled
							aria-invalid={Boolean(errors.privacyPolicy)}
							aria-describedby={
								errors.privacyPolicy ? "pdpa-privacy-policy-error" : undefined
							}
							className="mt-1"
						/>
						<div className="flex flex-col gap-1">
							<AppFieldLabel
								htmlFor="pdpa-privacy-policy"
								className="flex cursor-not-allowed flex-col items-start gap-1"
							>
								<AppFieldTitle>
									รับทราบนโยบายความเป็นส่วนตัวและนโยบายการรักษาพยาบาลสัตว์
								</AppFieldTitle>
								<AppFieldDescription>
									จำเป็นสำหรับการเปิดประวัติเวชระเบียนสัตว์เลี้ยงตามมาตรฐานของคลินิก
								</AppFieldDescription>
							</AppFieldLabel>
							{errors.privacyPolicy ? (
								<AppFieldError id="pdpa-privacy-policy-error">
									{errors.privacyPolicy}
								</AppFieldError>
							) : null}
						</div>
					</Field>

					<Field
						orientation="horizontal"
						className="min-h-11 items-start gap-3"
					>
						<Checkbox
							id="pdpa-appointment"
							checked={values.appointment}
							onCheckedChange={handleAppointmentChange}
							className="mt-1"
						/>
						<AppFieldLabel
							htmlFor="pdpa-appointment"
							className="cursor-pointer leading-relaxed"
						>
							<AppFieldTitle className="leading-relaxed">
								ยินยอมให้แจ้งเตือนนัดหมาย การฉีดวัคซีน และผลตรวจทางห้องปฏิบัติการ
							</AppFieldTitle>
						</AppFieldLabel>
					</Field>
				</FieldGroup>
			</AppFieldSet>
		</div>
	);
}
