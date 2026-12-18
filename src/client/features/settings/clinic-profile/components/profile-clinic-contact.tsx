import { cn } from "cn";
import { PhoneCall } from "lucide-react";
import {
	AppFieldError,
	AppFieldLabel,
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import { AppInput } from "#/client/shared/components/app-input-group";
import {
	Field,
	FieldContent,
	FieldGroup,
} from "#/client/shared/shadcn/components/ui/field";
import { CLINIC_LINE_OA_ID_MAX_LENGTH } from "#/shared/schemas/core/core-enums.schema";
import { CLINIC_PROFILE_VIEW_INPUT_CLASSNAME } from "../helpers/clinic-profile-form.helper";
import { useClinicProfileContactForm } from "../hooks/use-clinic-profile-contact-form";

export function ProfileClinicContact() {
	const {
		formattedPhoneNumber,
		lineOaId,
		errors,
		isInputDisabled,
		isViewLocked,
		handlePhoneNumberChange,
		handleLineOaIdChange,
	} = useClinicProfileContactForm();

	const lockedClassName = isViewLocked
		? CLINIC_PROFILE_VIEW_INPUT_CLASSNAME
		: undefined;

	return (
		<AppFieldSet className="gap-4">
			<AppFieldLegend>
				<PhoneCall aria-hidden="true" />
				<span>ช่องทางติดต่อ</span>
			</AppFieldLegend>
			<FieldGroup className="gap-4">
				<Field
					data-invalid={Boolean(errors.phoneNumber)}
					className="flex-col items-stretch gap-2 sm:flex-row sm:items-start sm:gap-4"
				>
					<AppFieldLabel
						htmlFor="clinic-phone-number"
						className="sm:w-44 sm:shrink-0 sm:pt-2"
					>
						<span>หมายเลขโทรศัพท์</span>
					</AppFieldLabel>
					<FieldContent className="min-w-0 flex-1 gap-2">
						<AppInput
							id="clinic-phone-number"
							name="phoneNumber"
							type="tel"
							inputMode="numeric"
							maxLength={12}
							autoComplete="tel"
							value={formattedPhoneNumber}
							placeholder="02-XXX-XXXX หรือ 08X-XXX-XXXX"
							disabled={isInputDisabled}
							aria-invalid={Boolean(errors.phoneNumber)}
							aria-describedby={
								errors.phoneNumber ? "clinic-phone-number-error" : undefined
							}
							className={cn("tracking-wide sm:max-w-md", lockedClassName)}
							onChange={handlePhoneNumberChange}
						/>
						{errors.phoneNumber ? (
							<AppFieldError id="clinic-phone-number-error">
								{errors.phoneNumber}
							</AppFieldError>
						) : null}
					</FieldContent>
				</Field>

				<Field
					data-invalid={Boolean(errors.lineOaId)}
					className="flex-col items-stretch gap-2 sm:flex-row sm:items-start sm:gap-4"
				>
					<AppFieldLabel
						htmlFor="clinic-line-oa-id"
						className="sm:w-44 sm:shrink-0 sm:pt-2"
					>
						<span>LINE OA ID</span>
					</AppFieldLabel>
					<FieldContent className="min-w-0 flex-1 gap-2">
						<AppInput
							id="clinic-line-oa-id"
							name="lineOaId"
							type="text"
							maxLength={CLINIC_LINE_OA_ID_MAX_LENGTH}
							autoCorrect="off"
							autoCapitalize="none"
							spellCheck={false}
							value={lineOaId}
							placeholder="เช่น @vet-clinic"
							disabled={isInputDisabled}
							aria-invalid={Boolean(errors.lineOaId)}
							aria-describedby={
								errors.lineOaId ? "clinic-line-oa-id-error" : undefined
							}
							className={cn(lockedClassName)}
							onChange={handleLineOaIdChange}
						/>
						{errors.lineOaId ? (
							<AppFieldError id="clinic-line-oa-id-error">
								{errors.lineOaId}
							</AppFieldError>
						) : null}
					</FieldContent>
				</Field>
			</FieldGroup>
		</AppFieldSet>
	);
}
