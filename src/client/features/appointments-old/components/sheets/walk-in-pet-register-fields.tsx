import { cn } from "cn";
import {
	CalendarIcon,
	OctagonAlert,
	PawPrint,
	Pill,
	Scale,
	ShieldAlert,
	Smile,
	TriangleAlert,
	Zap,
} from "lucide-react";
import { useWalkInClientModal } from "#/client/features/appointments-old/hooks/use-walk-in-client-modal";
import type { PetTemperament } from "#/client/features/appointments-old/models/queue.model";
import { AppCalendar } from "#/client/shared/components/app-calendar";
import {
	AppFieldDescription,
	AppFieldError,
	AppFieldLabel,
	AppFieldLegend,
	AppFieldSet,
	AppFieldTitle,
} from "#/client/shared/components/app-field";
import {
	AppInput,
	AppInputGroup,
	AppInputGroupInput,
} from "#/client/shared/components/app-input-group";
import {
	AppPopoverContent,
	AppPopoverTrigger,
} from "#/client/shared/components/app-popover";
import {
	AppSelectContent,
	AppSelectTrigger,
} from "#/client/shared/components/app-select";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Field,
	FieldContent,
} from "#/client/shared/shadcn/components/ui/field";
import {
	InputGroupAddon,
	InputGroupText,
} from "#/client/shared/shadcn/components/ui/input-group";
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
import { Textarea } from "#/client/shared/shadcn/components/ui/textarea";

const TEMPERAMENT_CHOICES: readonly {
	value: PetTemperament;
	title: string;
	description: string;
	icon: typeof Smile;
}[] = [
	{
		value: "DOCILE",
		title: "เชื่อง / อ่อนโยน",
		description: "จับบังคับและตรวจได้ตามปกติ",
		icon: Smile,
	},
	{
		value: "NERVOUS",
		title: "ตื่นกลัว / กังวล",
		description: "ตกใจง่าย ควรเข้าหาอย่างนุ่มนวล",
		icon: Zap,
	},
	{
		value: "AGGRESSIVE",
		title: "ดุ / ระวังกัด",
		description: "อาจกัดหรือข่วน ต้องมีผู้ช่วยจับบังคับ",
		icon: TriangleAlert,
	},
	{
		value: "NEEDS_MUZZLE",
		title: "ต้องใส่ตะกร้อครอบปาก",
		description: "ต้องสวมตะกร้อก่อนตรวจทุกครั้ง",
		icon: OctagonAlert,
	},
];

export function WalkInPetRegisterFields() {
	const {
		isEmergencyFastTrack,
		values,
		errors,
		speciesOptions,
		breedPresets,
		isPetCalendarOpen,
		setIsPetCalendarOpen,
		selectedPetDob,
		formattedPetDobLabel,
		petCalendarStart,
		defaultPetDobMonth,
		calendarEndMonth,
		calendarDisabledMatcher,
		handlePetNameChange,
		handleSpeciesGroupChange,
		handleBreedNameChange,
		handleSelectBreedPreset,
		handleSexChange,
		handleReproductiveChange,
		handlePetDobSelect,
		handleWeightChange,
		handleColorChange,
		handleMicrochipChange,
		handleTemperamentChange,
		handleInitialAllergiesChange,
		handleInitialConditionsChange,
	} = useWalkInClientModal();

	return (
		<>
			<AppFieldSet>
				<AppFieldLegend>
					<PawPrint aria-hidden="true" />
					<span>ข้อมูลสัตว์เลี้ยงใหม่</span>
				</AppFieldLegend>

				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<Field data-invalid={Boolean(errors.petName)} className="gap-2">
						<AppFieldLabel htmlFor="walkin-new-pet-name" className="text-sm">
							<span>ชื่อสัตว์เลี้ยง</span>
							<span className="font-bold text-destructive">*</span>
						</AppFieldLabel>
						<AppInput
							id="walkin-new-pet-name"
							value={values.petName}
							onChange={handlePetNameChange}
							placeholder="เช่น ไข่ตุ๋น"
							aria-invalid={Boolean(errors.petName)}
							aria-describedby={
								errors.petName ? "walkin-new-pet-name-error" : undefined
							}
						/>
						{errors.petName ? (
							<AppFieldError id="walkin-new-pet-name-error">
								{errors.petName}
							</AppFieldError>
						) : null}
					</Field>

					<Field className="gap-2">
						<AppFieldLabel htmlFor="walkin-new-pet-species" className="text-sm">
							<span>ชนิดสัตว์</span>
							<span className="font-bold text-destructive">*</span>
						</AppFieldLabel>
						<Select
							value={values.speciesGroup}
							items={speciesOptions}
							onValueChange={handleSpeciesGroupChange}
						>
							<AppSelectTrigger id="walkin-new-pet-species" className="w-full">
								<SelectValue />
							</AppSelectTrigger>
							<AppSelectContent className="bg-background">
								{speciesOptions.map((item) => (
									<SelectItem key={item.value} value={item.value}>
										{item.label}
									</SelectItem>
								))}
							</AppSelectContent>
						</Select>
					</Field>
				</div>

				{!isEmergencyFastTrack ? (
					<Field className="gap-2">
						<AppFieldLabel htmlFor="walkin-new-pet-breed" className="text-sm">
							สายพันธุ์
						</AppFieldLabel>
						{breedPresets.length > 0 ? (
							<div className="flex flex-wrap gap-2">
								{breedPresets.slice(0, 6).map((breed) => (
									<Button
										key={breed}
										type="button"
										size="sm"
										variant={values.breedName === breed ? "default" : "outline"}
										className="rounded-full"
										onClick={() => handleSelectBreedPreset(breed)}
									>
										{breed}
									</Button>
								))}
							</div>
						) : null}
						<AppInput
							id="walkin-new-pet-breed"
							value={values.breedName}
							onChange={handleBreedNameChange}
							placeholder="เช่น พันธุ์ผสม / ชิสุ"
						/>
					</Field>
				) : null}

				{!isEmergencyFastTrack ? (
					<>
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<Field className="gap-2">
								<AppFieldLabel className="text-sm">เพศสัตว์เลี้ยง</AppFieldLabel>
								<RadioGroup
									value={values.sex}
									onValueChange={handleSexChange}
									className="grid grid-cols-3 gap-2"
								>
									<AppFieldLabel
										htmlFor="walkin-pet-sex-male"
										className="cursor-pointer"
									>
										<Field
											orientation="horizontal"
											className="items-center justify-between gap-2"
										>
											<AppFieldTitle>ผู้</AppFieldTitle>
											<RadioGroupItem value="MALE" id="walkin-pet-sex-male" />
										</Field>
									</AppFieldLabel>
									<AppFieldLabel
										htmlFor="walkin-pet-sex-female"
										className="cursor-pointer"
									>
										<Field
											orientation="horizontal"
											className="items-center justify-between gap-2"
										>
											<AppFieldTitle>เมีย</AppFieldTitle>
											<RadioGroupItem
												value="FEMALE"
												id="walkin-pet-sex-female"
											/>
										</Field>
									</AppFieldLabel>
									<AppFieldLabel
										htmlFor="walkin-pet-sex-unknown"
										className="cursor-pointer"
									>
										<Field
											orientation="horizontal"
											className="items-center justify-between gap-2"
										>
											<AppFieldTitle>ไม่ทราบ</AppFieldTitle>
											<RadioGroupItem
												value="UNKNOWN"
												id="walkin-pet-sex-unknown"
											/>
										</Field>
									</AppFieldLabel>
								</RadioGroup>
							</Field>

							<Field className="gap-2">
								<AppFieldLabel className="text-sm">สถานะการทำหมัน</AppFieldLabel>
								<RadioGroup
									value={values.reproductiveStatus}
									onValueChange={handleReproductiveChange}
									className="grid grid-cols-3 gap-2"
								>
									<AppFieldLabel
										htmlFor="walkin-pet-rep-neutered"
										className="cursor-pointer"
									>
										<Field
											orientation="horizontal"
											className="items-center justify-between gap-2"
										>
											<AppFieldTitle>ทำแล้ว</AppFieldTitle>
											<RadioGroupItem
												value="NEUTERED"
												id="walkin-pet-rep-neutered"
											/>
										</Field>
									</AppFieldLabel>
									<AppFieldLabel
										htmlFor="walkin-pet-rep-intact"
										className="cursor-pointer"
									>
										<Field
											orientation="horizontal"
											className="items-center justify-between gap-2"
										>
											<AppFieldTitle>ยังไม่ทำ</AppFieldTitle>
											<RadioGroupItem
												value="INTACT"
												id="walkin-pet-rep-intact"
											/>
										</Field>
									</AppFieldLabel>
									<AppFieldLabel
										htmlFor="walkin-pet-rep-unknown"
										className="cursor-pointer"
									>
										<Field
											orientation="horizontal"
											className="items-center justify-between gap-2"
										>
											<AppFieldTitle>ไม่ทราบ</AppFieldTitle>
											<RadioGroupItem
												value="UNKNOWN"
												id="walkin-pet-rep-unknown"
											/>
										</Field>
									</AppFieldLabel>
								</RadioGroup>
							</Field>
						</div>

						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<Field
								data-invalid={Boolean(errors.initialWeightKg)}
								className="gap-2"
							>
								<AppFieldLabel
									htmlFor="walkin-new-pet-weight"
									className="text-sm"
								>
									น้ำหนักเริ่มต้น (ไม่บังคับ)
								</AppFieldLabel>
								<AppInputGroup>
									<InputGroupAddon align="inline-start">
										<Scale
											className="size-4 text-muted-foreground"
											aria-hidden="true"
										/>
									</InputGroupAddon>
									<AppInputGroupInput
										id="walkin-new-pet-weight"
										inputMode="decimal"
										value={values.initialWeightKg}
										onChange={handleWeightChange}
										placeholder="เช่น 4.5"
										aria-invalid={Boolean(errors.initialWeightKg)}
									/>
									<InputGroupAddon align="inline-end">
										<InputGroupText>กก.</InputGroupText>
									</InputGroupAddon>
								</AppInputGroup>
								{errors.initialWeightKg ? (
									<AppFieldError>{errors.initialWeightKg}</AppFieldError>
								) : null}
							</Field>

							<Field
								data-invalid={Boolean(errors.petDateOfBirth)}
								className="gap-2"
							>
								<AppFieldLabel htmlFor="walkin-new-pet-dob" className="text-sm">
									วันเกิดสัตว์เลี้ยง (ไม่บังคับ)
								</AppFieldLabel>
								<Popover
									open={isPetCalendarOpen}
									onOpenChange={setIsPetCalendarOpen}
								>
									<AppPopoverTrigger
										id="walkin-new-pet-dob"
										render={
											<Button
												type="button"
												variant="outline"
												className={cn(
													"w-full justify-start font-normal",
													!values.petDateOfBirth && "text-muted-foreground",
												)}
											/>
										}
									>
										<CalendarIcon
											className="mr-2 size-4 text-muted-foreground"
											aria-hidden="true"
										/>
										{formattedPetDobLabel || "เลือกวันเกิด"}
									</AppPopoverTrigger>
									<AppPopoverContent className="w-auto p-0" align="start">
										<AppCalendar
											mode="single"
											captionLayout="dropdown"
											selected={selectedPetDob}
											onSelect={handlePetDobSelect}
											startMonth={petCalendarStart}
											endMonth={calendarEndMonth}
											disabled={calendarDisabledMatcher}
											defaultMonth={defaultPetDobMonth}
										/>
									</AppPopoverContent>
								</Popover>
								{errors.petDateOfBirth ? (
									<AppFieldError>{errors.petDateOfBirth}</AppFieldError>
								) : null}
							</Field>
						</div>

						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<Field className="gap-2">
								<AppFieldLabel
									htmlFor="walkin-new-pet-color"
									className="text-sm"
								>
									สีและลักษณะเด่น (ไม่บังคับ)
								</AppFieldLabel>
								<AppInput
									id="walkin-new-pet-color"
									value={values.color}
									onChange={handleColorChange}
									placeholder="เช่น สามสี มีจุดขาวที่อก"
								/>
							</Field>

							<Field
								data-invalid={Boolean(errors.microchipNumber)}
								className="gap-2"
							>
								<AppFieldLabel
									htmlFor="walkin-new-pet-microchip"
									className="text-sm"
								>
									หมายเลขไมโครชิป 15 หลัก (ไม่บังคับ)
								</AppFieldLabel>
								<AppInput
									id="walkin-new-pet-microchip"
									inputMode="numeric"
									maxLength={15}
									value={values.microchipNumber}
									onChange={handleMicrochipChange}
									placeholder="900XXXXXXXXXXXX"
									aria-invalid={Boolean(errors.microchipNumber)}
								/>
								{errors.microchipNumber ? (
									<AppFieldError>{errors.microchipNumber}</AppFieldError>
								) : null}
							</Field>
						</div>
					</>
				) : null}
			</AppFieldSet>

			{!isEmergencyFastTrack ? (
				<AppFieldSet>
					<AppFieldLegend>
						<ShieldAlert aria-hidden="true" />
						<span>นิสัยการจับบังคับและความปลอดภัย</span>
					</AppFieldLegend>

					<Field className="gap-2">
						<AppFieldLabel className="text-sm">
							<span>ระดับความระมัดระวังในการจับบังคับ</span>
							<span className="font-bold text-destructive">*</span>
						</AppFieldLabel>
						<RadioGroup
							value={values.temperament}
							onValueChange={handleTemperamentChange}
							className="grid grid-cols-1 gap-4 sm:grid-cols-2"
						>
							{TEMPERAMENT_CHOICES.map((option) => {
								const isSelected = values.temperament === option.value;
								const IconComponent = option.icon;
								const id = `walkin-temp-${option.value.toLowerCase()}`;
								return (
									<AppFieldLabel
										key={option.value}
										htmlFor={id}
										className="cursor-pointer"
									>
										<Field
											orientation="horizontal"
											className="w-full items-center justify-between gap-2"
										>
											<div className="flex items-center gap-4">
												<div
													className={cn(
														"flex size-8 shrink-0 items-center justify-center rounded-full transition-colors",
														isSelected
															? "bg-primary text-primary-foreground"
															: "bg-muted text-muted-foreground",
													)}
												>
													<IconComponent
														className="size-4"
														aria-hidden="true"
													/>
												</div>
												<FieldContent className="gap-2">
													<AppFieldTitle>{option.title}</AppFieldTitle>
													<AppFieldDescription className="text-xs leading-relaxed">
														{option.description}
													</AppFieldDescription>
												</FieldContent>
											</div>
											<RadioGroupItem value={option.value} id={id} />
										</Field>
									</AppFieldLabel>
								);
							})}
						</RadioGroup>
					</Field>
				</AppFieldSet>
			) : null}

			{!isEmergencyFastTrack ? (
				<AppFieldSet>
					<AppFieldLegend>
						<Pill aria-hidden="true" />
						<span>ข้อมูลสุขภาพเบื้องต้นที่เจ้าของแจ้ง (ไม่บังคับ)</span>
					</AppFieldLegend>

					<Field className="gap-2">
						<AppFieldLabel
							htmlFor="walkin-new-pet-allergies"
							className="text-sm"
						>
							ประวัติแพ้ยา วัคซีน หรืออาหารเบื้องต้น
						</AppFieldLabel>
						<Textarea
							id="walkin-new-pet-allergies"
							value={values.initialAllergies}
							onChange={handleInitialAllergiesChange}
							placeholder="เช่น ยาเพนิซิลลิน, โปรตีนจากไก่ (เว้นว่างไว้หากยังไม่ทราบ)"
							className="min-h-16"
						/>
						<AppFieldDescription className="text-xs leading-relaxed">
							หากเว้นว่างไว้ ระบบจะตั้งสถานะเป็น &ldquo;ยังไม่ประเมิน&rdquo;
							เพื่อให้สัตวแพทย์ซักประวัติในห้องตรวจ
						</AppFieldDescription>
					</Field>

					<Field className="gap-2">
						<AppFieldLabel
							htmlFor="walkin-new-pet-conditions"
							className="text-sm"
						>
							โรคประจำตัวหรือภาวะสุขภาพเดิมเบื้องต้น
						</AppFieldLabel>
						<Textarea
							id="walkin-new-pet-conditions"
							value={values.initialConditions}
							onChange={handleInitialConditionsChange}
							placeholder="เช่น โรคไตเรื้อรัง, เคยขาหักมาก่อน"
							className="min-h-16"
						/>
					</Field>
				</AppFieldSet>
			) : null}
		</>
	);
}
