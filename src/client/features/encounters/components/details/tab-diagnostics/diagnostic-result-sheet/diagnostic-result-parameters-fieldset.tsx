import { cn } from "cn";
import { FlaskConical, Plus, Trash2 } from "lucide-react";
import { useDiagnosticResultFormContext } from "#/client/features/encounters/contexts/diagnostic-result-form.context";
import { GhostBadge, InfoBadge } from "#/client/shared/components/app-badge";
import {
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import {
	BUTTON_TRANSLUCENT_DESTRUCTIVE_HOVER,
	BUTTON_TRANSLUCENT_HOVER,
} from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
} from "#/client/shared/shadcn/components/ui/empty";
import { FieldContent } from "#/client/shared/shadcn/components/ui/field";
import { Item } from "#/client/shared/shadcn/components/ui/item";

export function DiagnosticResultParametersFieldset() {
	const {
		form,
		isImagingOrder,
		resultRows,
		abnormalFlagOptions,
		addCustomParameterRow,
		removeResultRow,
		isSubmitting,
	} = useDiagnosticResultFormContext();

	const hasResultRows = resultRows.length > 0;

	return (
		<AppFieldSet>
			<AppFieldLegend className={hasResultRows ? "w-full" : undefined}>
				<span
					className={
						hasResultRows
							? "flex flex-1 items-center gap-2"
							: "flex items-center gap-2"
					}
				>
					<FlaskConical aria-hidden="true" />
					<span>
						{isImagingOrder
							? "ค่าตรวจวัดเพิ่มเติมจากภาพ (ถ้ามี)"
							: `ค่าพารามิเตอร์ผลตรวจ (${resultRows.length} รายการ)`}
					</span>
				</span>
				{hasResultRows ? (
					<Button
						type="button"
						size="xs"
						variant="outline"
						className={cn(BUTTON_TRANSLUCENT_HOVER, "shrink-0")}
						disabled={isSubmitting}
						onClick={addCustomParameterRow}
					>
						<Plus data-icon="inline-start" aria-hidden="true" />
						<span>เพิ่มพารามิเตอร์เฉพาะเคส</span>
					</Button>
				) : null}
			</AppFieldLegend>

			<FieldContent className="flex flex-col gap-3">
				{!hasResultRows ? (
					<Empty className="gap-3 p-4">
						<EmptyHeader>
							<EmptyDescription className="text-xs leading-relaxed">
								{isImagingOrder
									? "งานภาพวินิจฉัยเน้นการแนบไฟล์ภาพและคำอ่านด้านล่าง หากต้องการระบุค่าตรวจวัดเฉพาะจุดสามารถกดเพิ่มพารามิเตอร์เฉพาะเคสได้"
									: "ยังไม่มีรายการพารามิเตอร์ สามารถกดเพิ่มพารามิเตอร์เฉพาะเคสหรือแนบไฟล์รายงานผลด้านล่าง"}
							</EmptyDescription>
						</EmptyHeader>
						<EmptyContent>
							<Button
								type="button"
								size="sm"
								variant="outline"
								className={BUTTON_TRANSLUCENT_HOVER}
								disabled={isSubmitting}
								onClick={addCustomParameterRow}
							>
								<Plus data-icon="inline-start" aria-hidden="true" />
								<span>เพิ่มพารามิเตอร์เฉพาะเคส</span>
							</Button>
						</EmptyContent>
					</Empty>
				) : (
					resultRows.map((row, index) => (
						<Item
							key={row.localKey}
							variant="outline"
							className="flex-col items-stretch gap-3 p-4"
						>
							<div className="flex flex-wrap items-center justify-between gap-2">
								<div className="flex flex-wrap items-center gap-2">
									<span className="text-xs font-medium text-muted-foreground tabular-nums">
										รายการที่ {index + 1}
									</span>
									{row.isCustomParameter ? (
										<InfoBadge>พารามิเตอร์เฉพาะเคส</InfoBadge>
									) : (
										<GhostBadge>พารามิเตอร์แนะนำ</GhostBadge>
									)}
								</div>

								<Button
									type="button"
									size="xs"
									variant="destructive"
									className={BUTTON_TRANSLUCENT_DESTRUCTIVE_HOVER}
									disabled={isSubmitting}
									onClick={() => removeResultRow(row.localKey)}
								>
									<Trash2 data-icon="inline-start" aria-hidden="true" />
									<span>ลบรายการ</span>
								</Button>
							</div>

							<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
								<form.AppField name={`results[${index}].parameterName`}>
									{(field) => (
										<field.TextField
											label="ชื่อพารามิเตอร์"
											required
											disabled={isSubmitting}
											placeholder="เช่น SDMA, Creatinine, PCV"
										/>
									)}
								</form.AppField>

								<form.AppField name={`results[${index}].resultValue`}>
									{(field) => (
										<field.TextField
											label="ค่าผลตรวจ"
											required
											disabled={isSubmitting}
											placeholder="เช่น 2.80 หรือ ไม่พบเชื้อ"
										/>
									)}
								</form.AppField>

								<form.AppField name={`results[${index}].unit`}>
									{(field) => (
										<field.TextField
											label="หน่วยวัด"
											disabled={isSubmitting}
											placeholder="เช่น mg/dL, %, U/L"
										/>
									)}
								</form.AppField>

								<form.AppField name={`results[${index}].referenceRange`}>
									{(field) => (
										<field.TextField
											label="ช่วงค่าอ้างอิง"
											disabled={isSubmitting}
											placeholder="เช่น 0.8 - 2.4"
										/>
									)}
								</form.AppField>

								<form.AppField name={`results[${index}].abnormalFlag`}>
									{(field) => (
										<field.SelectField
											label="สถานะค่าตรวจ"
											options={abnormalFlagOptions}
											disabled={isSubmitting}
										/>
									)}
								</form.AppField>

								<form.AppField name={`results[${index}].interpretationNotes`}>
									{(field) => (
										<field.TextField
											label="หมายเหตุแปลผลย่อย"
											disabled={isSubmitting}
											placeholder="ระบุคำอธิบายเพิ่มเติมเฉพาะค่านี้"
										/>
									)}
								</form.AppField>
							</div>
						</Item>
					))
				)}
			</FieldContent>
		</AppFieldSet>
	);
}
