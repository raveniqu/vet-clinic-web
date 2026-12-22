import { ArrowLeftRight } from "lucide-react";
import { useAdaptivePivotTypeDialog } from "#/client/features/encounters/hooks/use-adaptive-pivot-type-dialog";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "#/client/shared/shadcn/components/ui/dialog";

export function AdaptivePivotTypeDialog() {
	const { open, onOpenChange, encounter, form, typeOptions, isPending } =
		useAdaptivePivotTypeDialog();

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent
				showCloseButton={!isPending}
				className="flex flex-col gap-4 sm:max-w-md"
			>
				<form
					onSubmit={(event) => {
						event.preventDefault();
						event.stopPropagation();
						void form.handleSubmit();
					}}
					className="flex flex-col gap-4"
				>
					<DialogHeader className="gap-2">
						<DialogTitle className="flex items-center gap-2 text-base sm:text-lg">
							<ArrowLeftRight
								className="size-5 text-primary"
								aria-hidden="true"
							/>
							<span>ปรับประเภทการรักษา ({encounter.encounterNumber})</span>
						</DialogTitle>
						<DialogDescription className="text-sm leading-relaxed">
							เปลี่ยนประเภทเคสของ {encounter.petName}{" "}
							ระหว่างตรวจโดยไม่ต้องปิดเคสแล้วเปิดใหม่ (เช่น
							นัดฉีดวัคซีนแต่พบอาการป่วยต้องเปลี่ยนเป็นตรวจรักษาทั่วไป)
						</DialogDescription>
					</DialogHeader>

					<form.AppField name="encounterType">
						{(field) => (
							<field.SelectField
								label="ประเภทการรักษา"
								placeholder="เลือกประเภทการรักษา"
								options={typeOptions}
								disabled={isPending}
								selectContentClassName="bg-background/75"
							/>
						)}
					</form.AppField>

					<DialogFooter className="sm:justify-between">
						<Button
							type="button"
							variant="ghost"
							className={BUTTON_TRANSLUCENT_HOVER}
							disabled={isPending}
							onClick={() => onOpenChange(false)}
						>
							<span>ยกเลิก</span>
						</Button>

						<Button
							type="submit"
							size="sm"
							variant="default"
							disabled={isPending}
						>
							<span>{isPending ? "กำลังบันทึก..." : "บันทึกประเภทเคสใหม่"}</span>
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
