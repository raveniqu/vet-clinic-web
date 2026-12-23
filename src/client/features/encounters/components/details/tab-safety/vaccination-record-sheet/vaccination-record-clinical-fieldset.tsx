import { cn } from "cn";
import { Syringe } from "lucide-react";
import { useVaccinationRecordFormContext } from "#/client/features/encounters/contexts/vaccination-record-form.context";
import {
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import { BUTTON_TRANSLUCENT_IDLE } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { FieldContent } from "#/client/shared/shadcn/components/ui/field";

export function VaccinationRecordClinicalFieldset() {
	const {
		form,
		activeSource,
		activeEntryMode,
		routeOptions,
		doseVolumePresets,
		injectionSitePresets,
		clearSubmitError,
		isSubmitting,
	} = useVaccinationRecordFormContext();

	const isInClinicInventoryMode =
		activeSource === "IN_CLINIC" && activeEntryMode === "inventory";

	return (
		<AppFieldSet>
			<AppFieldLegend>
				<Syringe aria-hidden="true" />
				<span>รายละเอียดทางคลินิกของรายการที่ให้</span>
			</AppFieldLegend>

			<FieldContent className="flex flex-col gap-5">
				<form.AppField name="itemName">
					{(field) => (
						<field.TextField
							label="ชื่อวัคซีนหรือผลิตภัณฑ์"
							required
							disabled={isSubmitting}
							placeholder="เช่น วัคซีนรวมสุนัข 5 โรค, วัคซีนพิษสุนัขบ้า"
						/>
					)}
				</form.AppField>

				<form.AppField name="targetDiseases">
					{(field) => (
						<field.TextField
							label="โรคเป้าหมายที่ป้องกัน"
							required
							disabled={isSubmitting}
							placeholder="เช่น หัดสุนัข ลำไส้อักเสบ โรคพิษสุนัขบ้า"
						/>
					)}
				</form.AppField>

				{!isInClinicInventoryMode ? (
					<>
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<form.AppField name="lotNumber">
								{(field) => (
									<field.TextField
										label="เลขล็อตผลิตภัณฑ์"
										required={activeSource === "IN_CLINIC"}
										disabled={isSubmitting}
										placeholder="เช่น NB-2611A"
										className="tabular-nums"
									/>
								)}
							</form.AppField>

							<form.AppField name="expiryDate">
								{(field) => (
									<field.DateField
										label="วันหมดอายุของผลิตภัณฑ์"
										required={activeSource === "IN_CLINIC"}
										disabled={isSubmitting}
										description="ต้องไม่น้อยกว่าวันที่ฉีดหรือให้ยา"
									/>
								)}
							</form.AppField>
						</div>

						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<form.AppField name="manufacturer">
								{(field) => (
									<field.TextField
										label="บริษัทผู้ผลิต"
										disabled={isSubmitting}
										placeholder="ระบุชื่อบริษัทผู้ผลิต (ถ้ามี)"
									/>
								)}
							</form.AppField>

							<div className="flex flex-col gap-2">
								<form.AppField name="doseVolume">
									{(field) => (
										<field.TextField
											label="ปริมาณที่ใช้"
											disabled={isSubmitting}
											placeholder="เช่น 1.0 mL, 1 เม็ด"
										/>
									)}
								</form.AppField>

								<form.Field name="doseVolume">
									{(field) => (
										<div className="flex flex-wrap items-center gap-2">
											{doseVolumePresets.map((preset) => (
												<Button
													key={preset}
													type="button"
													size="xs"
													variant="ghost"
													disabled={isSubmitting}
													aria-pressed={field.state.value === preset}
													onClick={() => {
														clearSubmitError();
														field.handleChange(preset);
													}}
													className={cn(
														BUTTON_TRANSLUCENT_IDLE,
														"aria-pressed:bg-primary/15 aria-pressed:text-primary",
													)}
												>
													{preset}
												</Button>
											))}
										</div>
									)}
								</form.Field>
							</div>
						</div>
					</>
				) : null}

				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<form.AppField name="route">
						{(field) => (
							<field.SelectField
								label="ช่องทางการให้ยาหรือวัคซีน"
								options={routeOptions}
								placeholder="เลือกช่องทางการให้"
								disabled={isSubmitting}
							/>
						)}
					</form.AppField>

					<div className="flex flex-col gap-2">
						<form.AppField name="injectionSite">
							{(field) => (
								<field.TextField
									label="ตำแหน่งที่ฉีดหรือให้ยา"
									disabled={isSubmitting}
									placeholder="เช่น หลังคอ, สะโพกขวา"
								/>
							)}
						</form.AppField>

						<form.Field name="injectionSite">
							{(field) => (
								<div className="flex flex-wrap items-center gap-2">
									{injectionSitePresets.map((preset) => (
										<Button
											key={preset}
											type="button"
											size="xs"
											variant="ghost"
											disabled={isSubmitting}
											aria-pressed={field.state.value === preset}
											onClick={() => {
												clearSubmitError();
												field.handleChange(preset);
											}}
											className={cn(
												BUTTON_TRANSLUCENT_IDLE,
												"aria-pressed:bg-primary/15 aria-pressed:text-primary",
											)}
										>
											{preset}
										</Button>
									))}
								</div>
							)}
						</form.Field>
					</div>
				</div>
			</FieldContent>
		</AppFieldSet>
	);
}
