import { Ambulance, Loader2 } from "lucide-react";
import { useSurgeryReferralDialog } from "#/client/features/encounters/hooks/use-surgery-referral-dialog";
import { AppAlert } from "#/client/shared/components/app-alert";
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

export function SurgeryReferralDialog() {
	const {
		open,
		surgery,
		encounter,
		formId,
		form,
		submitError,
		isPending,
		onOpenChange,
	} = useSurgeryReferralDialog();

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent
				showCloseButton={!isPending}
				className="flex flex-col gap-4 sm:max-w-xl"
			>
				<form
					id={formId}
					onSubmit={(event) => {
						event.preventDefault();
						event.stopPropagation();
						void form.handleSubmit();
					}}
					className="flex flex-col gap-4"
				>
					<DialogHeader className="gap-2">
						<DialogTitle className="flex items-center gap-2 text-base sm:text-lg">
							<Ambulance
								className="size-5 text-destructive"
								aria-hidden="true"
							/>
							<span>ส่งต่อโรงพยาบาลสัตว์ ({surgery?.surgeryNumber ?? ""})</span>
						</DialogTitle>
						<DialogDescription className="text-sm leading-relaxed">
							เนื่องจากคลินิกให้บริการแบบไป-กลับและไม่รับสัตว์ค้างคืน ระบบได้รวบรวมยาสลบ
							สิ่งที่ตรวจพบ ยาที่ใช้ และสัญญาณชีพของ {encounter.petName}{" "}
							เพื่อสร้างใบส่งตัวเข้าคลังเอกสารอัตโนมัติ
						</DialogDescription>
					</DialogHeader>

					{submitError ? (
						<AppAlert
							alertType="negative"
							title="ไม่สามารถบันทึกการส่งต่อได้"
							description={submitError}
						/>
					) : null}

					<form.AppForm>
						<div className="flex flex-col gap-4">
							<form.AppField name="referralHospitalName">
								{(field) => (
									<field.TextField
										label="โรงพยาบาลสัตว์ปลายทาง"
										required
										placeholder="เช่น โรงพยาบาลสัตว์ 24 ชั่วโมง"
										disabled={isPending}
									/>
								)}
							</form.AppField>

							<form.AppField name="referralReason">
								{(field) => (
									<field.TextField
										label="เหตุผลในการส่งต่อรักษาต่อเนื่อง"
										required
										placeholder="เช่น ต้องการเฝ้าระวังใกล้ชิดต่อเนื่องข้ามคืน"
										disabled={isPending}
									/>
								)}
							</form.AppField>

							<form.AppField name="referralClinicalSummary">
								{(field) => (
									<field.TextareaField
										label="สรุปข้อมูลทางคลินิก ยาสลบ และหัตถการที่จะระบุในใบส่งตัว"
										rows={6}
										disabled={isPending}
									/>
								)}
							</form.AppField>
						</div>
					</form.AppForm>

					<DialogFooter className="gap-2 sm:justify-between">
						<Button
							type="button"
							variant="ghost"
							className={BUTTON_TRANSLUCENT_HOVER}
							disabled={isPending}
							onClick={() => onOpenChange(false)}
						>
							ยกเลิก
						</Button>

						<Button type="submit" size="sm" disabled={isPending}>
							{isPending ? (
								<>
									<Loader2
										className="animate-spin"
										data-icon="inline-start"
										aria-hidden="true"
									/>
									<span>กำลังออกใบส่งตัว...</span>
								</>
							) : (
								<>
									<Ambulance data-icon="inline-start" aria-hidden="true" />
									<span>ยืนยันส่งต่อและสร้างใบส่งตัว</span>
								</>
							)}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
