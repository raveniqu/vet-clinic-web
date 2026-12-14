import { Stethoscope, TextPen, X } from "lucide-react";
import { AppointmentNewServiceCatalogPicker } from "#/client/features/appointments/components/appointment/form/appointment-new-service-catalog-picker";
import { AppointmentNewServiceCategoryPicker } from "#/client/features/appointments/components/appointment/form/appointment-new-service-category-picker";
import { AppointmentServicesPickerProvider } from "#/client/features/appointments/contexts/appointment/appointment-services-picker.context";
import { useAppointmentDetailEditForm } from "#/client/features/appointments/hooks/appointment/use-appointment-detail-edit-form";
import { AppAlert } from "#/client/shared/components/app-alert";
import {
	AppFieldError,
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Card,
	CardContent,
	CardHeader,
	CardTitle,
} from "#/client/shared/shadcn/components/ui/card";
import { Field, FieldGroup } from "#/client/shared/shadcn/components/ui/field";

export function AppointmentDetailEditForm() {
	const {
		hasAppointment,
		formId,
		form,
		isPending,
		servicesPickerValue,
		appointmentTypeOptions,
		bookingChannelOptions,
		vetOptions,
		selectedServices,
		durationSummary,
		serviceConsistency,
		handleTogglePickerService,
		handleSwitchSuggestedType,
	} = useAppointmentDetailEditForm();

	if (!hasAppointment) return null;

	return (
		<AppointmentServicesPickerProvider value={servicesPickerValue}>
			<form.AppForm>
				<form
					id={formId}
					className="flex flex-col gap-6"
					onSubmit={(event) => {
						event.preventDefault();
						event.stopPropagation();
						void form.handleSubmit();
					}}
				>
					<AppFieldSet className="gap-4">
						<AppFieldLegend>
							<Stethoscope />
							<span>ข้อมูลการนัดหมาย</span>
						</AppFieldLegend>

						<FieldGroup className="gap-4">
							<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
								<form.AppField name="appointmentType">
									{(field) => (
										<field.SelectField
											label="ประเภทการนัดหมาย *"
											disabled={isPending}
											options={appointmentTypeOptions}
										/>
									)}
								</form.AppField>

								<form.AppField name="bookingChannel">
									{(field) => (
										<field.SelectField
											label="ช่องทางการนัดหมาย *"
											disabled={isPending}
											options={bookingChannelOptions}
										/>
									)}
								</form.AppField>
							</div>

							<form.AppField name="veterinarianId">
								{(field) => (
									<field.SelectField
										label="สัตวแพทย์ผู้ตรวจ *"
										disabled={isPending}
										options={vetOptions}
										description="หากต้องการย้ายวันหรือเวลา กรุณาใช้เมนู จัดการนัดหมาย -> เลื่อนนัดหมาย"
									/>
								)}
							</form.AppField>

							<form.AppField name="appointmentReason">
								{(field) => (
									<field.TextareaField
										label="เหตุผลการนัดหมาย / อาการเบื้องต้น"
										required
										rows={3}
										disabled={isPending}
										placeholder="ระบุอาการเบื้องต้นหรือเหตุผลการนัดหมาย..."
									/>
								)}
							</form.AppField>

							<form.AppField name="internalNotes">
								{(field) => (
									<field.TextareaField
										label="หมายเหตุภายในคลินิก (ไม่ส่งให้ลูกค้า)"
										rows={2}
										disabled={isPending}
										placeholder="ระบุข้อควรระวังหรือข้อมูลประสานงานสำหรับทีมภายใน..."
									/>
								)}
							</form.AppField>
						</FieldGroup>
					</AppFieldSet>

					<AppFieldSet className="gap-4">
						<AppFieldLegend>
							<TextPen />
							<span>รายการบริการ</span>
							<span className="text-destructive">*</span>
						</AppFieldLegend>

						<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
							<AppointmentNewServiceCategoryPicker />
							<AppointmentNewServiceCatalogPicker />
						</div>

						<form.AppField name="selectedServiceIds">
							{(field) => (
								<Field className="gap-2">
									{selectedServices.length > 0 ? (
										<Card
											size="sm"
											className="gap-3 rounded-2xl py-4 shadow-none"
										>
											<CardHeader className="flex flex-row items-center justify-between gap-2 px-4">
												<CardTitle className="text-sm font-semibold">
													บริการที่เลือก ({selectedServices.length})
												</CardTitle>
												<Badge variant="secondary" className="tabular-nums">
													รวม {durationSummary.totalDurationMinutes} นาที
												</Badge>
											</CardHeader>
											<CardContent className="flex flex-wrap gap-2 px-4">
												{selectedServices.map((srv) => (
													<Badge
														key={srv.serviceCatalogId}
														variant="outline"
														className="gap-1 py-1 pr-1"
													>
														<span>{srv.serviceName}</span>
														<span className="text-xs text-muted-foreground tabular-nums">
															{srv.defaultDurationMinutes}น.
														</span>
														<Button
															type="button"
															variant="ghost"
															size="icon-xs"
															disabled={isPending}
															aria-label={`นำ ${srv.serviceName} ออก`}
															onClick={() =>
																handleTogglePickerService(srv.serviceCatalogId)
															}
														>
															<X className="size-3" aria-hidden="true" />
														</Button>
													</Badge>
												))}
											</CardContent>
										</Card>
									) : null}

									<AppFieldError errors={field.state.meta.errors} />
								</Field>
							)}
						</form.AppField>

						{serviceConsistency.typeMismatch
							? (() => {
									const mismatch = serviceConsistency.typeMismatch;
									return (
										<AppAlert
											alertType="info"
											title="พบรายการบริการที่น่าจะตรงกับประเภทนัดอื่น"
											description={mismatch.reason}
											actions={
												<Button
													type="button"
													variant="outline"
													size="xs"
													disabled={isPending}
													onClick={() =>
														handleSwitchSuggestedType(mismatch.suggestedType)
													}
												>
													เปลี่ยนเป็น {mismatch.suggestedTypeLabel}
												</Button>
											}
										/>
									);
								})()
							: null}

						{serviceConsistency.speciesMismatches.length > 0 ? (
							<AppAlert
								alertType="warning"
								title="มีบริการที่ไม่ได้ระบุให้รองรับชนิดสัตว์นี้โดยตรง"
								description={serviceConsistency.speciesMismatches
									.map((srv) => srv.serviceName)
									.join(", ")}
							/>
						) : null}
					</AppFieldSet>
				</form>
			</form.AppForm>
		</AppointmentServicesPickerProvider>
	);
}
