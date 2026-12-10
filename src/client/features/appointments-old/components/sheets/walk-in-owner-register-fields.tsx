import { cn } from "cn";
import {
	AlertTriangle,
	Building2,
	CalendarIcon,
	Home,
	ShieldCheck,
	UserRound,
	UserRoundCheck,
} from "lucide-react";
import { useWalkInClientModal } from "#/client/features/appointments-old/hooks/use-walk-in-client-modal";
import { AppCalendar } from "#/client/shared/components/app-calendar";
import {
	AppFieldDescription,
	AppFieldError,
	AppFieldLabel,
	AppFieldLegend,
	AppFieldSet,
	AppFieldTitle,
} from "#/client/shared/components/app-field";
import { AppInput } from "#/client/shared/components/app-input-group";
import {
	AppPopoverContent,
	AppPopoverTrigger,
} from "#/client/shared/components/app-popover";
import {
	AppSelectContent,
	AppSelectTrigger,
} from "#/client/shared/components/app-select";
import { AppThaiAddressFields } from "#/client/shared/components/app-thai-address-fields";
import { formatPhoneNumber } from "#/client/shared/helpers/formatters";
import {
	Alert,
	AlertDescription,
	AlertTitle,
} from "#/client/shared/shadcn/components/ui/alert";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { Checkbox } from "#/client/shared/shadcn/components/ui/checkbox";
import {
	Field,
	FieldContent,
	FieldGroup,
} from "#/client/shared/shadcn/components/ui/field";
import {
	Item,
	ItemContent,
	ItemDescription,
	ItemMedia,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";
import { Popover } from "#/client/shared/shadcn/components/ui/popover";
import {
	RadioGroup,
	RadioGroupItem,
} from "#/client/shared/shadcn/components/ui/radio-group";
import {
	Select,
	SelectItem,
	SelectValue,
} from "#/client/shared/shadcn/components/ui/select";

export function WalkInOwnerRegisterFields() {
	const {
		isAddingPetToExistingOwner,
		targetExistingOwner,
		isEmergencyFastTrack,
		values,
		errors,
		isJuristicOwner,
		prefixOptions,
		genderOptions,
		acquisitionOptions,
		formattedPhoneValue,
		formattedTaxIdValue,
		duplicatePhoneOwner,
		duplicateTaxIdOwner,
		addressController,
		isOwnerCalendarOpen,
		setIsOwnerCalendarOpen,
		selectedOwnerDob,
		formattedOwnerDobLabel,
		ownerCalendarStart,
		defaultOwnerDobMonth,
		calendarEndMonth,
		calendarDisabledMatcher,
		handleOwnerTypeChange,
		handlePrefixChange,
		handleFirstNameChange,
		handleLastNameChange,
		handlePhoneChange,
		handleTaxIdChange,
		handleOwnerDobSelect,
		handleGenderChange,
		handleAcquisitionChange,
		handlePrivacyPolicyChange,
		handleAppointmentConsentChange,
		handleUseDuplicateOwner,
	} = useWalkInClientModal();

	if (isAddingPetToExistingOwner && targetExistingOwner) {
		return (
			<AppFieldSet className="gap-4">
				<AppFieldLegend>
					<UserRoundCheck aria-hidden="true" />
					<span>เจ้าของสัตว์เลี้ยง (บัญชีเดิม)</span>
				</AppFieldLegend>
				<Item variant="muted" className="gap-4 bg-primary/5">
					<ItemMedia variant="icon">
						<UserRoundCheck
							className="size-4 text-primary"
							aria-hidden="true"
						/>
					</ItemMedia>
					<ItemContent className="gap-2">
						<ItemTitle className="flex-wrap">
							<span>{targetExistingOwner.displayName}</span>
							<span className="font-mono text-sm font-normal text-muted-foreground">
								({targetExistingOwner.ownerCode})
							</span>
						</ItemTitle>
						<ItemDescription>
							โทร: {formatPhoneNumber(targetExistingOwner.phoneNumber)}
						</ItemDescription>
					</ItemContent>
				</Item>
			</AppFieldSet>
		);
	}

	return (
		<>
			<AppFieldSet className="gap-6">
				<AppFieldLegend>
					<UserRound aria-hidden="true" />
					<span>ข้อมูลเจ้าของสัตว์เลี้ยง</span>
				</AppFieldLegend>

				{!isEmergencyFastTrack ? (
					<Field className="gap-2">
						<AppFieldLabel className="text-sm">
							ประเภทเจ้าของสัตว์เลี้ยง
						</AppFieldLabel>
						<RadioGroup
							value={values.ownerType}
							onValueChange={handleOwnerTypeChange}
							className="grid grid-cols-1 gap-4 sm:grid-cols-2"
						>
							<AppFieldLabel
								htmlFor="walkin-owner-type-individual"
								className="cursor-pointer text-sm"
							>
								<Field
									orientation="horizontal"
									className="w-full items-center justify-between gap-2"
								>
									<div className="flex items-center gap-2">
										<UserRound
											className="size-4 text-primary"
											aria-hidden="true"
										/>
										<AppFieldTitle>บุคคลธรรมดา</AppFieldTitle>
									</div>
									<RadioGroupItem
										value="INDIVIDUAL"
										id="walkin-owner-type-individual"
									/>
								</Field>
							</AppFieldLabel>

							<AppFieldLabel
								htmlFor="walkin-owner-type-juristic"
								className="cursor-pointer text-sm"
							>
								<Field
									orientation="horizontal"
									className="w-full items-center justify-between gap-2"
								>
									<div className="flex items-center gap-2">
										<Building2
											className="size-4 text-primary"
											aria-hidden="true"
										/>
										<AppFieldTitle>นิติบุคคล / องค์กร</AppFieldTitle>
									</div>
									<RadioGroupItem
										value="JURISTIC"
										id="walkin-owner-type-juristic"
									/>
								</Field>
							</AppFieldLabel>
						</RadioGroup>
					</Field>
				) : null}

				<div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
					{!isEmergencyFastTrack ? (
						<Field className="gap-2 sm:col-span-3">
							<AppFieldLabel htmlFor="walkin-owner-prefix" className="text-sm">
								<span>คำนำหน้า</span>
								<span className="font-bold text-destructive">*</span>
							</AppFieldLabel>
							<Select
								value={values.prefix}
								items={prefixOptions}
								onValueChange={handlePrefixChange}
							>
								<AppSelectTrigger id="walkin-owner-prefix" className="w-full">
									<SelectValue />
								</AppSelectTrigger>
								<AppSelectContent>
									{prefixOptions.map((item) => (
										<SelectItem key={item.value} value={item.value}>
											{item.label}
										</SelectItem>
									))}
								</AppSelectContent>
							</Select>
						</Field>
					) : null}

					<Field
						data-invalid={Boolean(errors.firstName)}
						className={cn(
							"gap-2",
							isEmergencyFastTrack
								? "sm:col-span-12"
								: isJuristicOwner
									? "sm:col-span-9"
									: "sm:col-span-4",
						)}
					>
						<AppFieldLabel
							htmlFor="walkin-owner-first-name"
							className="text-sm"
						>
							<span>
								{isEmergencyFastTrack
									? "ชื่อผู้ติดต่อ / เจ้าของสัตว์"
									: isJuristicOwner
										? "ชื่อองค์กร / นิติบุคคล"
										: "ชื่อจริง"}
							</span>
							<span className="font-bold text-destructive">*</span>
						</AppFieldLabel>
						<AppInput
							id="walkin-owner-first-name"
							value={values.firstName}
							onChange={handleFirstNameChange}
							placeholder={
								!isEmergencyFastTrack && isJuristicOwner
									? "เช่น บริษัท สยามเพ็ท จำกัด"
									: isEmergencyFastTrack
										? "เช่น คุณสมชาย"
										: "เช่น สมชาย"
							}
							aria-invalid={Boolean(errors.firstName)}
							aria-describedby={
								errors.firstName ? "walkin-owner-first-name-error" : undefined
							}
						/>
						{errors.firstName ? (
							<AppFieldError id="walkin-owner-first-name-error">
								{errors.firstName}
							</AppFieldError>
						) : null}
					</Field>

					{!isEmergencyFastTrack && !isJuristicOwner ? (
						<Field
							data-invalid={Boolean(errors.lastName)}
							className="gap-2 sm:col-span-5"
						>
							<AppFieldLabel
								htmlFor="walkin-owner-last-name"
								className="text-sm"
							>
								<span>นามสกุล</span>
								<span className="font-bold text-destructive">*</span>
							</AppFieldLabel>
							<AppInput
								id="walkin-owner-last-name"
								value={values.lastName}
								onChange={handleLastNameChange}
								placeholder="เช่น ใจดี"
								aria-invalid={Boolean(errors.lastName)}
								aria-describedby={
									errors.lastName ? "walkin-owner-last-name-error" : undefined
								}
							/>
							{errors.lastName ? (
								<AppFieldError id="walkin-owner-last-name-error">
									{errors.lastName}
								</AppFieldError>
							) : null}
						</Field>
					) : null}
				</div>

				<Field data-invalid={Boolean(errors.phoneNumber)} className="gap-2">
					<AppFieldLabel htmlFor="walkin-owner-phone" className="text-sm">
						<span>เบอร์โทรศัพท์ติดต่อ</span>
						<span className="font-bold text-destructive">*</span>
					</AppFieldLabel>
					<AppInput
						id="walkin-owner-phone"
						type="tel"
						inputMode="numeric"
						autoComplete="tel"
						maxLength={12}
						value={formattedPhoneValue}
						onChange={handlePhoneChange}
						placeholder="08X-XXX-XXXX"
						aria-invalid={Boolean(errors.phoneNumber)}
						aria-describedby={
							errors.phoneNumber ? "walkin-owner-phone-error" : undefined
						}
					/>
					{errors.phoneNumber ? (
						<AppFieldError id="walkin-owner-phone-error">
							{errors.phoneNumber}
						</AppFieldError>
					) : null}

					{duplicatePhoneOwner ? (
						<Alert
							variant="destructive"
							className="mt-2 gap-2 rounded-2xl has-[>svg]:gap-x-4"
						>
							<AlertTriangle className="size-4" aria-hidden="true" />
							<AlertTitle className="text-sm font-semibold">
								พบเบอร์โทรศัพท์นี้ในทะเบียนแล้ว
							</AlertTitle>
							<AlertDescription className="mt-2 flex flex-col gap-2 text-sm leading-relaxed">
								<span>
									ตรงกับคุณ <strong>{duplicatePhoneOwner.displayName}</strong> (
									{duplicatePhoneOwner.ownerCode})
								</span>
								<Button
									type="button"
									size="sm"
									variant="outline"
									className="w-fit"
									onClick={() =>
										handleUseDuplicateOwner(duplicatePhoneOwner.ownerId)
									}
								>
									ใช้เจ้าของรายนี้และเพิ่มสัตว์ตัวใหม่แทน
								</Button>
							</AlertDescription>
						</Alert>
					) : null}
				</Field>

				{!isEmergencyFastTrack ? (
					<>
						<Field data-invalid={Boolean(errors.taxId)} className="gap-2">
							<AppFieldLabel htmlFor="walkin-owner-tax-id" className="text-sm">
								<span>
									{isJuristicOwner
										? "เลขประจำตัวผู้เสียภาษีนิติบุคคล (13 หลัก)"
										: "เลขบัตรประชาชน / เลขผู้เสียภาษี (13 หลัก)"}
								</span>
								<span className="font-bold text-destructive">*</span>
							</AppFieldLabel>
							<AppInput
								id="walkin-owner-tax-id"
								inputMode="numeric"
								maxLength={17}
								value={formattedTaxIdValue}
								onChange={handleTaxIdChange}
								placeholder="X-XXXX-XXXXX-XX-X"
								aria-invalid={Boolean(errors.taxId)}
								aria-describedby={
									errors.taxId ? "walkin-owner-tax-id-error" : undefined
								}
							/>
							{errors.taxId ? (
								<AppFieldError id="walkin-owner-tax-id-error">
									{errors.taxId}
								</AppFieldError>
							) : null}
							{duplicateTaxIdOwner ? (
								<Alert
									variant="destructive"
									className="mt-2 gap-2 rounded-2xl has-[>svg]:gap-x-4"
								>
									<AlertTriangle className="size-4" aria-hidden="true" />
									<AlertTitle className="text-sm font-semibold">
										พบเลขประจำตัว 13 หลักซ้ำในทะเบียน
									</AlertTitle>
									<AlertDescription className="mt-2 flex flex-col gap-2 text-sm leading-relaxed">
										<span>
											ตรงกับ <strong>{duplicateTaxIdOwner.displayName}</strong> (
											{duplicateTaxIdOwner.ownerCode})
										</span>
										<Button
											type="button"
											size="sm"
											variant="outline"
											className="w-fit"
											onClick={() =>
												handleUseDuplicateOwner(duplicateTaxIdOwner.ownerId)
											}
										>
											ใช้เจ้าของรายนี้และเพิ่มสัตว์ตัวใหม่แทน
										</Button>
									</AlertDescription>
								</Alert>
							) : null}
						</Field>

						{!isJuristicOwner ? (
							<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
								<Field
									data-invalid={Boolean(errors.ownerDateOfBirth)}
									className="gap-2"
								>
									<AppFieldLabel htmlFor="walkin-owner-dob" className="text-sm">
										<span>วันเกิดเจ้าของสัตว์</span>
										<span className="font-bold text-destructive">*</span>
									</AppFieldLabel>
									<Popover
										open={isOwnerCalendarOpen}
										onOpenChange={setIsOwnerCalendarOpen}
									>
										<AppPopoverTrigger
											id="walkin-owner-dob"
											render={
												<Button
													type="button"
													variant="outline"
													aria-invalid={Boolean(errors.ownerDateOfBirth)}
													className={cn(
														"w-full justify-start font-normal",
														!values.ownerDateOfBirth && "text-muted-foreground",
													)}
												/>
											}
										>
											<CalendarIcon
												className="mr-2 size-4 text-muted-foreground"
												aria-hidden="true"
											/>
											{formattedOwnerDobLabel || "เลือกวันเกิด"}
										</AppPopoverTrigger>
										<AppPopoverContent className="w-auto p-0" align="start">
											<AppCalendar
												mode="single"
												captionLayout="dropdown"
												selected={selectedOwnerDob}
												onSelect={handleOwnerDobSelect}
												startMonth={ownerCalendarStart}
												endMonth={calendarEndMonth}
												disabled={calendarDisabledMatcher}
												defaultMonth={defaultOwnerDobMonth}
											/>
										</AppPopoverContent>
									</Popover>
									{errors.ownerDateOfBirth ? (
										<AppFieldError>{errors.ownerDateOfBirth}</AppFieldError>
									) : null}
								</Field>

								<Field className="gap-2">
									<AppFieldLabel
										htmlFor="walkin-owner-gender"
										className="text-sm"
									>
										<span>เพศ</span>
										<span className="font-bold text-destructive">*</span>
									</AppFieldLabel>
									<Select
										value={values.gender}
										items={genderOptions}
										onValueChange={handleGenderChange}
									>
										<AppSelectTrigger
											id="walkin-owner-gender"
											className="w-full"
										>
											<SelectValue />
										</AppSelectTrigger>
										<AppSelectContent>
											{genderOptions.map((item) => (
												<SelectItem key={item.value} value={item.value}>
													{item.label}
												</SelectItem>
											))}
										</AppSelectContent>
									</Select>
								</Field>
							</div>
						) : null}
					</>
				) : null}
			</AppFieldSet>

			{!isEmergencyFastTrack ? (
				<>
					<AppFieldSet>
						<AppFieldLegend>
							<Home aria-hidden="true" />
							<span>ที่อยู่ปัจจุบัน</span>
						</AppFieldLegend>
						<AppThaiAddressFields
							idPrefix="walkin-owner-residential"
							controller={addressController}
						/>
					</AppFieldSet>

					<AppFieldSet>
						<AppFieldLegend>
							<ShieldCheck aria-hidden="true" />
							<span>ช่องทางรู้จักคลินิกและความยินยอม PDPA</span>
						</AppFieldLegend>

						<Field className="gap-2">
							<AppFieldLabel
								htmlFor="walkin-owner-acquisition"
								className="text-sm"
							>
								รู้จักคลินิกจากช่องทางใด?
							</AppFieldLabel>
							<Select
								value={values.acquisitionChannel}
								items={acquisitionOptions}
								onValueChange={handleAcquisitionChange}
							>
								<AppSelectTrigger
									id="walkin-owner-acquisition"
									className="w-full"
								>
									<SelectValue />
								</AppSelectTrigger>
								<AppSelectContent>
									{acquisitionOptions.map((item) => (
										<SelectItem key={item.value} value={item.value}>
											{item.label}
										</SelectItem>
									))}
								</AppSelectContent>
							</Select>
						</Field>

						<FieldGroup className="gap-4">
							<Field
								orientation="horizontal"
								className="items-start gap-2"
								data-invalid={Boolean(errors.privacyPolicy)}
							>
								<Checkbox
									id="walkin-pdpa-privacy"
									checked={values.privacyPolicy}
									onCheckedChange={(checked) =>
										handlePrivacyPolicyChange(Boolean(checked))
									}
									className="mt-1"
								/>
								<AppFieldLabel
									htmlFor="walkin-pdpa-privacy"
									className="cursor-pointer"
								>
									<FieldContent className="gap-2">
										<AppFieldTitle>
											รับทราบนโยบายความเป็นส่วนตัวและนโยบายการรักษา *
										</AppFieldTitle>
										<AppFieldDescription className="text-xs leading-relaxed">
											จำเป็นสำหรับการเปิดประวัติเวชระเบียนสัตว์เลี้ยงตามมาตรฐานของคลินิก
										</AppFieldDescription>
									</FieldContent>
								</AppFieldLabel>
							</Field>
							{errors.privacyPolicy ? (
								<AppFieldError>{errors.privacyPolicy}</AppFieldError>
							) : null}

							<Field orientation="horizontal" className="items-start gap-2">
								<Checkbox
									id="walkin-pdpa-appointment"
									checked={values.appointmentConsent}
									onCheckedChange={(checked) =>
										handleAppointmentConsentChange(Boolean(checked))
									}
									className="mt-1"
								/>
								<AppFieldLabel
									htmlFor="walkin-pdpa-appointment"
									className="cursor-pointer"
								>
									<AppFieldTitle>
										ยินยอมให้แจ้งเตือนนัดหมาย วัคซีน และผลตรวจทางห้องปฏิบัติการ
									</AppFieldTitle>
								</AppFieldLabel>
							</Field>
						</FieldGroup>
					</AppFieldSet>
				</>
			) : null}
		</>
	);
}
