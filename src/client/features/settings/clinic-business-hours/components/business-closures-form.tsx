import { CalendarPlus, Loader2, RotateCcw } from "lucide-react";
import { AppAlert } from "#/client/shared/components/app-alert";
import {
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { FieldGroup } from "#/client/shared/shadcn/components/ui/field";
import { useBusinessClosuresForm } from "../hooks/use-business-closures-form";
import { BusinessClosuresFieldName } from "./business-closures-field-name";
import { BusinessClosuresFieldRange } from "./business-closures-field-range";
import { BusinessClosuresFieldReason } from "./business-closures-field-reason";
import { BusinessClosuresFieldTypes } from "./business-closures-field-types";

export function BusinessClosuresForm() {
	const { submitError, isPending, handleReset, handleSubmit } =
		useBusinessClosuresForm();

	return (
		<form onSubmit={handleSubmit}>
			<AppFieldSet>
				<AppFieldLegend className="flex items-center gap-2">
					<CalendarPlus className="size-4" />
					<span>เพิ่มวันหยุด</span>
				</AppFieldLegend>

				<div className="flex flex-col gap-4">
					<FieldGroup className="gap-4">
						<BusinessClosuresFieldTypes />
						<BusinessClosuresFieldName />
						<BusinessClosuresFieldRange />
						<BusinessClosuresFieldReason />
					</FieldGroup>

					{submitError && (
						<AppAlert
							alertType="negative"
							title="ไม่สามารถเพิ่มวันหยุดได้"
							description={submitError}
						/>
					)}

					<div className="flex flex-wrap items-center justify-end gap-2 pt-2">
						<Button
							type="button"
							variant="ghost"
							size="sm"
							className={BUTTON_TRANSLUCENT_HOVER}
							disabled={isPending}
							onClick={handleReset}
						>
							<RotateCcw data-icon="inline-start" />
							<span>ล้างฟอร์ม</span>
						</Button>
						<Button
							type="submit"
							variant="ghost"
							size="sm"
							className={BUTTON_TRANSLUCENT_HOVER}
							disabled={isPending}
						>
							{isPending ? (
								<Loader2 className="animate-spin" data-icon="inline-start" />
							) : (
								<CalendarPlus data-icon="inline-start" />
							)}
							<span>เพิ่มวันหยุด</span>
						</Button>
					</div>
				</div>
			</AppFieldSet>
		</form>
	);
}
