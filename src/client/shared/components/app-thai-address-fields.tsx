import { Search, SparklesIcon } from "lucide-react";
import type { GeoAddressSuggestion } from "#/client/shared/hooks/use-geo-thai";
import type {
	ThaiDistrictItem,
	ThaiSubdistrictItem,
	UseThaiAddressFieldsReturn,
} from "#/client/shared/hooks/use-thai-address-fields";
import {
	Combobox,
	ComboboxContent,
	ComboboxEmpty,
	ComboboxItem,
	ComboboxList,
} from "../shadcn/components/ui/combobox";
import { Field, FieldContent, FieldGroup } from "../shadcn/components/ui/field";
import { InputGroupAddon } from "../shadcn/components/ui/input-group";
import { AppFieldError, AppFieldLabel } from "./app-field";
import { AppComboboxInput, AppInput } from "./app-input-group";

export interface AppThaiAddressFieldsProps {
	idPrefix: string;
	controller: UseThaiAddressFieldsReturn;
	addressLinePlaceholder?: string;
	required?: boolean;
}

export function AppThaiAddressFields({
	idPrefix,
	controller,
	addressLinePlaceholder = "เช่น 88/12 ซ.ทองหล่อ 13 ถ.สุขุมวิท 55",
	required = true,
}: AppThaiAddressFieldsProps) {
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
	} = controller;

	return (
		<div className="flex flex-col gap-6">
			<FieldContent className="gap-2">
				<AppFieldLabel htmlFor={`${idPrefix}-geo-search`}>
					<SparklesIcon className="size-4 text-amber-500" aria-hidden="true" />
					<span>ค้นหาที่อยู่อัตโนมัติ (รหัสไปรษณีย์ / แขวง / เขต)</span>
				</AppFieldLabel>
				<Combobox<GeoAddressSuggestion>
					items={suggestions}
					filter={null}
					onInputValueChange={setQuery}
					onValueChange={handleSuggestionSelect}
					itemToStringLabel={(item) => item.displayText}
					isItemEqualToValue={(a, b) => a.id === b.id}
				>
					<AppComboboxInput
						id={`${idPrefix}-geo-search`}
						placeholder="เช่น 10110, วัฒนา หรือ คลองตันเหนือ..."
						showClear
					>
						<InputGroupAddon align="inline-start">
							<Search className="size-4 text-muted-foreground" />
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
								<ComboboxItem key={item.id} value={item} className="gap-4">
									{item.displayText}
								</ComboboxItem>
							))}
						</ComboboxList>
					</ComboboxContent>
				</Combobox>
			</FieldContent>

			<Field data-invalid={Boolean(errors.addressLine)} className="gap-2">
				<AppFieldLabel htmlFor={`${idPrefix}-address-line`}>
					<span>ที่อยู่ (บ้านเลขที่ อาคาร หมู่บ้าน ซอย ถนน)</span>
					{required ? (
						<span className="font-bold text-destructive">*</span>
					) : null}
				</AppFieldLabel>
				<AppInput
					id={`${idPrefix}-address-line`}
					value={values.addressLine}
					onChange={handleAddressLineChange}
					placeholder={addressLinePlaceholder}
					aria-invalid={Boolean(errors.addressLine)}
					aria-describedby={
						errors.addressLine ? `${idPrefix}-address-line-error` : undefined
					}
				/>
				{errors.addressLine ? (
					<AppFieldError id={`${idPrefix}-address-line-error`}>
						{errors.addressLine}
					</AppFieldError>
				) : null}
			</Field>

			<FieldGroup className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
				<Field data-invalid={Boolean(errors.subdistrict)} className="gap-2">
					<AppFieldLabel htmlFor={`${idPrefix}-subdistrict`}>
						<span>แขวง / ตำบล</span>
						{required ? (
							<span className="font-bold text-destructive">*</span>
						) : null}
					</AppFieldLabel>
					<Combobox<ThaiSubdistrictItem>
						items={subdistrictItems}
						value={selectedSubdistrictItem}
						onInputValueChange={setSubdistrictSearchInput}
						onValueChange={handleSubdistrictSelect}
						itemToStringLabel={(item) => item.displayText}
						isItemEqualToValue={(a, b) => a.id === b.id}
					>
						<AppComboboxInput
							id={`${idPrefix}-subdistrict`}
							placeholder="เลือกหรือค้นหาแขวง / ตำบล..."
							showClear
							className="w-full"
							aria-invalid={Boolean(errors.subdistrict)}
							aria-describedby={
								errors.subdistrict ? `${idPrefix}-subdistrict-error` : undefined
							}
						/>
						<ComboboxContent
							align="start"
							sideOffset={4}
							className="z-50 w-(--anchor-width) bg-popover/95 backdrop-blur-md"
						>
							<ComboboxList>
								<ComboboxEmpty className="py-4 text-center text-sm text-muted-foreground">
									พิมพ์อย่างน้อย 2 ตัวอักษรเพื่อค้นหาแขวง / ตำบล...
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
						<AppFieldError id={`${idPrefix}-subdistrict-error`}>
							{errors.subdistrict}
						</AppFieldError>
					) : null}
				</Field>

				<Field data-invalid={Boolean(errors.district)} className="gap-2">
					<AppFieldLabel htmlFor={`${idPrefix}-district`}>
						<span>เขต / อำเภอ</span>
						{required ? (
							<span className="font-bold text-destructive">*</span>
						) : null}
					</AppFieldLabel>
					<Combobox<ThaiDistrictItem>
						items={districtItems}
						value={selectedDistrictItem}
						onInputValueChange={setDistrictSearchInput}
						onValueChange={handleDistrictSelect}
						itemToStringLabel={(item) => item.displayText}
						isItemEqualToValue={(a, b) => a.id === b.id}
					>
						<AppComboboxInput
							id={`${idPrefix}-district`}
							placeholder="เลือกหรือค้นหาเขต / อำเภอ..."
							showClear
							className="w-full"
							aria-invalid={Boolean(errors.district)}
							aria-describedby={
								errors.district ? `${idPrefix}-district-error` : undefined
							}
						/>
						<ComboboxContent
							align="start"
							sideOffset={4}
							className="z-50 w-(--anchor-width) bg-popover/95 backdrop-blur-md"
						>
							<ComboboxList>
								<ComboboxEmpty className="py-4 text-center text-sm text-muted-foreground">
									ไม่พบเขต / อำเภอที่ตรงกัน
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
						<AppFieldError id={`${idPrefix}-district-error`}>
							{errors.district}
						</AppFieldError>
					) : null}
				</Field>

				<Field data-invalid={Boolean(errors.province)} className="gap-2">
					<AppFieldLabel htmlFor={`${idPrefix}-province`}>
						<span>จังหวัด</span>
						{required ? (
							<span className="font-bold text-destructive">*</span>
						) : null}
					</AppFieldLabel>
					<Combobox<string>
						items={provinceOptions}
						value={values.province || null}
						onInputValueChange={setProvinceSearchInput}
						onValueChange={handleProvinceChange}
					>
						<AppComboboxInput
							id={`${idPrefix}-province`}
							placeholder="เลือกหรือค้นหาจังหวัด..."
							showClear
							className="w-full"
							aria-invalid={Boolean(errors.province)}
							aria-describedby={
								errors.province ? `${idPrefix}-province-error` : undefined
							}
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
						<AppFieldError id={`${idPrefix}-province-error`}>
							{errors.province}
						</AppFieldError>
					) : null}
				</Field>

				<Field data-invalid={Boolean(errors.postalCode)} className="gap-2">
					<AppFieldLabel htmlFor={`${idPrefix}-postal-code`}>
						<span>รหัสไปรษณีย์</span>
						{required ? (
							<span className="font-bold text-destructive">*</span>
						) : null}
					</AppFieldLabel>
					<AppInput
						id={`${idPrefix}-postal-code`}
						inputMode="numeric"
						maxLength={5}
						value={values.postalCode}
						onChange={handlePostalCodeChange}
						placeholder="เช่น 10110"
						aria-invalid={Boolean(errors.postalCode)}
						aria-describedby={
							errors.postalCode ? `${idPrefix}-postal-code-error` : undefined
						}
						className="tracking-wider sm:max-w-36"
					/>
					{errors.postalCode ? (
						<AppFieldError id={`${idPrefix}-postal-code-error`}>
							{errors.postalCode}
						</AppFieldError>
					) : null}
				</Field>
			</FieldGroup>
		</div>
	);
}
