import { cn } from "cn";
import { LocationEdit, Search, SparklesIcon } from "lucide-react";
import {
	AppFieldError,
	AppFieldLabel,
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import {
	AppComboboxInput,
	AppInput,
} from "#/client/shared/components/app-input-group";
import type { GeoAddressSuggestion } from "#/client/shared/hooks/use-geo-thai";
import type {
	ThaiDistrictItem,
	ThaiSubdistrictItem,
} from "#/client/shared/hooks/use-thai-address-fields";
import {
	Combobox,
	ComboboxContent,
	ComboboxEmpty,
	ComboboxItem,
	ComboboxList,
} from "#/client/shared/shadcn/components/ui/combobox";
import {
	Field,
	FieldContent,
	FieldGroup,
} from "#/client/shared/shadcn/components/ui/field";
import { InputGroupAddon } from "#/client/shared/shadcn/components/ui/input-group";
import { CLINIC_ADDRESS_LINE_MAX_LENGTH } from "#/shared/schemas/core/core-enums.schema";
import { CLINIC_PROFILE_VIEW_INPUT_CLASSNAME } from "../helpers/clinic-profile-form.helper";
import { useClinicProfileAddressForm } from "../hooks/use-clinic-profile-address-form";

export function ProfileClinicAddress() {
	const { isEditing, isInputDisabled, isViewLocked, addressController } =
		useClinicProfileAddressForm();

	const {
		values,
		errors,
		query,
		setQuery,
		suggestions,
		provinceOptions,
		districtItems,
		subdistrictItems,
		selectedDistrictItem,
		selectedSubdistrictItem,
		setProvinceSearchInput,
		setDistrictSearchInput,
		setSubdistrictSearchInput,
		handleSuggestionSelect,
		handleAddressLineChange,
		handleProvinceChange,
		handleDistrictSelect,
		handleSubdistrictSelect,
		handlePostalCodeChange,
	} = addressController;

	const lockedInputClassName = isViewLocked
		? CLINIC_PROFILE_VIEW_INPUT_CLASSNAME
		: undefined;

	const lockedComboboxClassName = isViewLocked
		? "bg-muted/40 shadow-none [&_input]:disabled:opacity-85 [&_input]:disabled:cursor-default"
		: undefined;

	const canShowControls = isEditing && !isInputDisabled;

	return (
		<AppFieldSet className="gap-4">
			<AppFieldLegend>
				<LocationEdit aria-hidden="true" />
				<span>ที่อยู่คลินิก</span>
			</AppFieldLegend>
			<FieldGroup className="gap-4">
				{isEditing ? (
					<Field className="flex-col items-stretch gap-2 sm:flex-row sm:items-start sm:gap-4">
						<AppFieldLabel
							htmlFor="clinic-geo-search"
							className="sm:w-44 sm:shrink-0 sm:pt-2"
						>
							<SparklesIcon
								className="size-4 shrink-0 text-amber-500"
								aria-hidden="true"
							/>
							<span>ค้นหาที่อยู่อัตโนมัติ</span>
						</AppFieldLabel>
						<FieldContent className="min-w-0 flex-1 gap-2">
							<Combobox<GeoAddressSuggestion>
								disabled={isInputDisabled}
								items={suggestions}
								filter={null}
								onInputValueChange={setQuery}
								onValueChange={handleSuggestionSelect}
								itemToStringLabel={(item) => item.displayText}
								isItemEqualToValue={(a, b) => a.id === b.id}
							>
								<AppComboboxInput
									id="clinic-geo-search"
									disabled={isInputDisabled}
									placeholder="พิมพ์รหัสไปรษณีย์ ตำบล/แขวง หรืออำเภอ/เขต..."
									showClear={canShowControls}
								>
									<InputGroupAddon align="inline-start">
										<Search
											className="size-4 text-muted-foreground"
											aria-hidden="true"
										/>
									</InputGroupAddon>
								</AppComboboxInput>

								<ComboboxContent
									align="start"
									sideOffset={4}
									className="z-50 w-(--anchor-width) bg-popover/95 backdrop-blur-md"
								>
									<ComboboxList>
										<ComboboxEmpty className="py-4 text-center text-sm text-muted-foreground">
											{query.trim().length < 2
												? "พิมพ์อย่างน้อย 2 ตัวอักษรเพื่อค้นหาที่อยู่..."
												: "ไม่พบข้อมูลที่อยู่ที่ตรงกัน"}
										</ComboboxEmpty>
										{suggestions.map((item) => (
											<ComboboxItem
												key={item.id}
												value={item}
												className="gap-4"
											>
												{item.displayText}
											</ComboboxItem>
										))}
									</ComboboxList>
								</ComboboxContent>
							</Combobox>
						</FieldContent>
					</Field>
				) : null}

				<Field
					data-invalid={Boolean(errors.addressLine)}
					className="flex-col items-stretch gap-2 sm:flex-row sm:items-start sm:gap-4"
				>
					<AppFieldLabel
						htmlFor="clinic-address-line"
						className="sm:w-44 sm:shrink-0 sm:pt-2"
					>
						<span>ที่อยู่</span>
					</AppFieldLabel>
					<FieldContent className="min-w-0 flex-1 gap-2">
						<AppInput
							id="clinic-address-line"
							name="addressLine"
							type="text"
							maxLength={CLINIC_ADDRESS_LINE_MAX_LENGTH}
							autoComplete="street-address"
							value={values.addressLine}
							placeholder="เช่น 123/45 ถนนมิตรภาพ"
							disabled={isInputDisabled}
							aria-invalid={Boolean(errors.addressLine)}
							aria-describedby={
								errors.addressLine ? "clinic-address-line-error" : undefined
							}
							className={cn(lockedInputClassName)}
							onChange={handleAddressLineChange}
						/>
						{errors.addressLine ? (
							<AppFieldError id="clinic-address-line-error">
								{errors.addressLine}
							</AppFieldError>
						) : null}
					</FieldContent>
				</Field>

				<Field
					data-invalid={Boolean(errors.subdistrict)}
					className="flex-col items-stretch gap-2 sm:flex-row sm:items-start sm:gap-4"
				>
					<AppFieldLabel
						htmlFor="clinic-subdistrict"
						className="sm:w-44 sm:shrink-0 sm:pt-2"
					>
						<span>ตำบล / แขวง</span>
					</AppFieldLabel>
					<FieldContent className="min-w-0 flex-1 gap-2">
						<Combobox<ThaiSubdistrictItem>
							disabled={isInputDisabled}
							items={subdistrictItems}
							value={selectedSubdistrictItem}
							onInputValueChange={setSubdistrictSearchInput}
							onValueChange={handleSubdistrictSelect}
							itemToStringLabel={(item) =>
								item.nameTh || item.nameEn || item.displayText
							}
							isItemEqualToValue={(a, b) => a.id === b.id}
						>
							<AppComboboxInput
								id="clinic-subdistrict"
								disabled={isInputDisabled}
								placeholder="เลือกหรือค้นหาตำบล / แขวง..."
								showTrigger={canShowControls}
								showClear={canShowControls}
								aria-invalid={Boolean(errors.subdistrict)}
								aria-describedby={
									errors.subdistrict ? "clinic-subdistrict-error" : undefined
								}
								className={cn(lockedComboboxClassName)}
							/>
							<ComboboxContent
								align="start"
								sideOffset={4}
								className="z-50 w-(--anchor-width) bg-popover/95 backdrop-blur-md"
							>
								<ComboboxList>
									<ComboboxEmpty className="py-4 text-center text-sm text-muted-foreground">
										พิมพ์อย่างน้อย 2 ตัวอักษรเพื่อค้นหาตำบล / แขวง...
									</ComboboxEmpty>
									{subdistrictItems.map((sub) => (
										<ComboboxItem key={sub.id} value={sub} className="gap-4">
											{sub.displayText}
										</ComboboxItem>
									))}
								</ComboboxList>
							</ComboboxContent>
						</Combobox>
						{errors.subdistrict ? (
							<AppFieldError id="clinic-subdistrict-error">
								{errors.subdistrict}
							</AppFieldError>
						) : null}
					</FieldContent>
				</Field>

				<Field
					data-invalid={Boolean(errors.district)}
					className="flex-col items-stretch gap-2 sm:flex-row sm:items-start sm:gap-4"
				>
					<AppFieldLabel
						htmlFor="clinic-district"
						className="sm:w-44 sm:shrink-0 sm:pt-2"
					>
						<span>อำเภอ / เขต</span>
					</AppFieldLabel>
					<FieldContent className="min-w-0 flex-1 gap-2">
						<Combobox<ThaiDistrictItem>
							disabled={isInputDisabled}
							items={districtItems}
							value={selectedDistrictItem}
							onInputValueChange={setDistrictSearchInput}
							onValueChange={handleDistrictSelect}
							itemToStringLabel={(item) =>
								item.nameTh || item.nameEn || item.displayText
							}
							isItemEqualToValue={(a, b) => a.id === b.id}
						>
							<AppComboboxInput
								id="clinic-district"
								disabled={isInputDisabled}
								placeholder="เลือกหรือค้นหาอำเภอ / เขต..."
								showTrigger={canShowControls}
								showClear={canShowControls}
								aria-invalid={Boolean(errors.district)}
								aria-describedby={
									errors.district ? "clinic-district-error" : undefined
								}
								className={cn(lockedComboboxClassName)}
							/>
							<ComboboxContent
								align="start"
								sideOffset={4}
								className="z-50 w-(--anchor-width) bg-popover/95 backdrop-blur-md"
							>
								<ComboboxList>
									<ComboboxEmpty className="py-4 text-center text-sm text-muted-foreground">
										ไม่พบอำเภอ / เขตที่ตรงกัน
									</ComboboxEmpty>
									{districtItems.map((dist) => (
										<ComboboxItem key={dist.id} value={dist} className="gap-4">
											{dist.displayText}
										</ComboboxItem>
									))}
								</ComboboxList>
							</ComboboxContent>
						</Combobox>
						{errors.district ? (
							<AppFieldError id="clinic-district-error">
								{errors.district}
							</AppFieldError>
						) : null}
					</FieldContent>
				</Field>

				<Field
					data-invalid={Boolean(errors.province)}
					className="flex-col items-stretch gap-2 sm:flex-row sm:items-start sm:gap-4"
				>
					<AppFieldLabel
						htmlFor="clinic-province"
						className="sm:w-44 sm:shrink-0 sm:pt-2"
					>
						<span>จังหวัด</span>
					</AppFieldLabel>
					<FieldContent className="min-w-0 flex-1 gap-2">
						<Combobox<string>
							disabled={isInputDisabled}
							items={provinceOptions}
							value={values.province || null}
							onInputValueChange={setProvinceSearchInput}
							onValueChange={handleProvinceChange}
						>
							<AppComboboxInput
								id="clinic-province"
								disabled={isInputDisabled}
								placeholder="เลือกหรือค้นหาจังหวัด..."
								showTrigger={canShowControls}
								showClear={canShowControls}
								aria-invalid={Boolean(errors.province)}
								aria-describedby={
									errors.province ? "clinic-province-error" : undefined
								}
								className={cn(lockedComboboxClassName)}
							/>
							<ComboboxContent
								align="start"
								sideOffset={4}
								className="z-50 w-(--anchor-width) bg-popover/95 backdrop-blur-md"
							>
								<ComboboxList>
									<ComboboxEmpty className="py-4 text-center text-sm text-muted-foreground">
										ไม่พบจังหวัดที่ตรงกัน
									</ComboboxEmpty>
									{provinceOptions.map((prov) => (
										<ComboboxItem key={prov} value={prov} className="gap-4">
											{prov}
										</ComboboxItem>
									))}
								</ComboboxList>
							</ComboboxContent>
						</Combobox>
						{errors.province ? (
							<AppFieldError id="clinic-province-error">
								{errors.province}
							</AppFieldError>
						) : null}
					</FieldContent>
				</Field>

				<Field
					data-invalid={Boolean(errors.postalCode)}
					className="flex-col items-stretch gap-2 sm:flex-row sm:items-start sm:gap-4"
				>
					<AppFieldLabel
						htmlFor="clinic-postal-code"
						className="sm:w-44 sm:shrink-0 sm:pt-2"
					>
						<span>รหัสไปรษณีย์</span>
					</AppFieldLabel>
					<FieldContent className="min-w-0 flex-1 gap-2">
						<AppInput
							id="clinic-postal-code"
							name="postalCode"
							type="text"
							inputMode="numeric"
							maxLength={5}
							autoComplete="postal-code"
							value={values.postalCode}
							placeholder="เช่น 40000"
							disabled={isInputDisabled}
							aria-invalid={Boolean(errors.postalCode)}
							aria-describedby={
								errors.postalCode ? "clinic-postal-code-error" : undefined
							}
							className={cn("tracking-wider sm:max-w-36", lockedInputClassName)}
							onChange={handlePostalCodeChange}
						/>
						{errors.postalCode ? (
							<AppFieldError id="clinic-postal-code-error">
								{errors.postalCode}
							</AppFieldError>
						) : null}
					</FieldContent>
				</Field>
			</FieldGroup>
		</AppFieldSet>
	);
}
