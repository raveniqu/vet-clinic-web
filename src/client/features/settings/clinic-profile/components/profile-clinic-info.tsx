import { cn } from "cn";
import { Store } from "lucide-react";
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
import {
	CLINIC_LICENSE_NUMBER_MAX_LENGTH,
	CLINIC_NAME_MAX_LENGTH,
} from "#/shared/schemas/core/core-enums.schema";
import { CLINIC_PROFILE_VIEW_INPUT_CLASSNAME } from "../helpers/clinic-profile-form.helper";
import { useClinicProfileInfoForm } from "../hooks/use-clinic-profile-info-form";

export function ProfileClinicInfo() {
	const {
		values,
		errors,
		clinicNameInputRef,
		isInputDisabled,
		isViewLocked,
		handleClinicNameChange,
		handleLicenseNumberChange,
	} = useClinicProfileInfoForm();

	const lockedClassName = isViewLocked
		? CLINIC_PROFILE_VIEW_INPUT_CLASSNAME
		: undefined;

	return (
		<AppFieldSet className="gap-4">
			<AppFieldLegend>
				<Store aria-hidden="true" />
				<span>ข้อมูลคลินิก</span>
			</AppFieldLegend>
			<FieldGroup className="gap-4">
				<Field
					data-invalid={Boolean(errors.clinicName)}
					className="flex-col items-stretch gap-2 sm:flex-row sm:items-start sm:gap-4"
				>
					<AppFieldLabel
						htmlFor="clinic-name"
						className="sm:w-44 sm:shrink-0 sm:pt-2"
					>
						<span>ชื่อคลินิก</span>
						<span className="font-bold text-destructive" aria-hidden="true">
							*
						</span>
					</AppFieldLabel>
					<FieldContent className="min-w-0 flex-1 gap-2">
						<AppInput
							ref={clinicNameInputRef}
							id="clinic-name"
							name="clinicName"
							type="text"
							required
							maxLength={CLINIC_NAME_MAX_LENGTH}
							autoComplete="organization"
							value={values.clinicName}
							placeholder="ระบุชื่อคลินิกสัตวแพทย์"
							disabled={isInputDisabled}
							aria-invalid={Boolean(errors.clinicName)}
							aria-describedby={
								errors.clinicName ? "clinic-name-error" : undefined
							}
							className={cn(lockedClassName)}
							onChange={handleClinicNameChange}
						/>
						{errors.clinicName ? (
							<AppFieldError id="clinic-name-error">
								{errors.clinicName}
							</AppFieldError>
						) : null}
					</FieldContent>
				</Field>

				<Field
					data-invalid={Boolean(errors.licenseNumber)}
					className="flex-col items-stretch gap-2 sm:flex-row sm:items-start sm:gap-4"
				>
					<AppFieldLabel
						htmlFor="clinic-license-number"
						className="sm:w-44 sm:shrink-0 sm:pt-2"
					>
						<span>เลขที่ใบอนุญาต</span>
					</AppFieldLabel>
					<FieldContent className="min-w-0 flex-1 gap-2">
						<AppInput
							id="clinic-license-number"
							name="licenseNumber"
							type="text"
							maxLength={CLINIC_LICENSE_NUMBER_MAX_LENGTH}
							autoCorrect="off"
							spellCheck={false}
							value={values.licenseNumber}
							placeholder="เช่น ขก.012/2569"
							disabled={isInputDisabled}
							aria-invalid={Boolean(errors.licenseNumber)}
							aria-describedby={
								errors.licenseNumber ? "clinic-license-number-error" : undefined
							}
							className={cn(lockedClassName)}
							onChange={handleLicenseNumberChange}
						/>
						{errors.licenseNumber ? (
							<AppFieldError id="clinic-license-number-error">
								{errors.licenseNumber}
							</AppFieldError>
						) : null}
					</FieldContent>
				</Field>
			</FieldGroup>
		</AppFieldSet>
	);
}
