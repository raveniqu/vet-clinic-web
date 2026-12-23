import { HeartCrack } from "lucide-react";
import { useMarkPetDeceasedDialog } from "#/client/features/encounters/hooks/use-mark-pet-deceased-dialog";
import { AppAlert } from "#/client/shared/components/app-alert";
import { AppFieldLabel } from "#/client/shared/components/app-field";
import {
	BUTTON_TRANSLUCENT_DESTRUCTIVE_HOVER,
	BUTTON_TRANSLUCENT_HOVER,
} from "#/client/shared/components/app-link";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
} from "#/client/shared/shadcn/components/ui/alert-dialog";
import { Field } from "#/client/shared/shadcn/components/ui/field";
import { Textarea } from "#/client/shared/shadcn/components/ui/textarea";

export function MarkPetDeceasedDialog() {
	const {
		open,
		onOpenChange,
		encounter,
		isSyntheticPet,
		reason,
		setReason,
		confirmMarkDeceased,
		isPending,
	} = useMarkPetDeceasedDialog();

	return (
		<AlertDialog open={open} onOpenChange={onOpenChange}>
			<AlertDialogContent className="flex flex-col gap-4 sm:max-w-lg">
				<AlertDialogHeader className="gap-2">
					<AlertDialogTitle className="flex items-center gap-2 text-base sm:text-lg">
						<HeartCrack
							className="size-5 text-destructive"
							aria-hidden="true"
						/>
						<span>ยืนยันบันทึกสถานะสัตว์เลี้ยงเสียชีวิต</span>
					</AlertDialogTitle>
					<AlertDialogDescription className="text-sm leading-relaxed">
						คุณกำลังบันทึกว่า{" "}
						<span className="font-semibold text-foreground">
							{encounter.petName}
						</span>{" "}
						(<span className="font-mono tabular-nums">{encounter.petCode}</span>
						) เสียชีวิตระหว่างเคส{" "}
						<span className="font-mono tabular-nums">
							{encounter.encounterNumber}
						</span>
					</AlertDialogDescription>
				</AlertDialogHeader>

				<AppAlert
					alertType="negative"
					title="ผลกระทบอัตโนมัติข้ามระบบ (Cascade Update)"
					description={
						<ul className="flex list-disc flex-col gap-1 pl-4 text-xs leading-relaxed">
							<li>
								ปรับสถานะสัตว์เลี้ยงเป็น{" "}
								<span className="font-semibold">เสียชีวิตแล้ว (DECEASED)</span>
								{!isSyntheticPet ? " (บันทึกลงฐานข้อมูลสัตว์เลี้ยงจริง)" : ""}
							</li>
							<li>
								ยกเลิกนัดหมายล่วงหน้า รายการติดตามอาการ และแผนวัคซีนคงค้างทั้งหมดอัตโนมัติ
							</li>
							<li>
								ยกเลิกคิวรอตรวจที่ยังไม่เริ่มตรวจของ {encounter.petName}{" "}
								และคงเวชระเบียนเคสนี้ไว้เพื่อบันทึกสรุปต่อไป
							</li>
						</ul>
					}
				/>

				<Field>
					<AppFieldLabel htmlFor="mark-deceased-reason">
						บันทึกเพิ่มเติม / สาเหตุ (ไม่บังคับ)
					</AppFieldLabel>
					<Textarea
						id="mark-deceased-reason"
						value={reason}
						onChange={(event) => setReason(event.target.value)}
						placeholder="เช่น เสียชีวิตระหว่างทำหัตถการกู้ชีพฉุกเฉิน เวลา..."
						rows={2}
						disabled={isPending}
						maxLength={500}
					/>
				</Field>

				<AlertDialogFooter>
					<AlertDialogCancel
						variant="ghost"
						className={BUTTON_TRANSLUCENT_HOVER}
						disabled={isPending}
					>
						<span>ยกเลิก</span>
					</AlertDialogCancel>
					<AlertDialogAction
						variant="destructive"
						className={BUTTON_TRANSLUCENT_DESTRUCTIVE_HOVER}
						disabled={isPending}
						onClick={(event) => {
							event.preventDefault();
							void confirmMarkDeceased();
						}}
					>
						<span>{isPending ? "กำลังบันทึก..." : "ยืนยันสัตว์เลี้ยงเสียชีวิต"}</span>
					</AlertDialogAction>
				</AlertDialogFooter>
			</AlertDialogContent>
		</AlertDialog>
	);
}
