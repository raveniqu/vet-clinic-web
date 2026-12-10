import { UserX } from "lucide-react";
import { useNoShowDialog } from "#/client/features/appointments-old/hooks/use-no-show-dialog";
import {
	AppFieldDescription,
	AppFieldLabel,
} from "#/client/shared/components/app-field";
import {
	AlertDialog,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
} from "#/client/shared/shadcn/components/ui/alert-dialog";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { Field } from "#/client/shared/shadcn/components/ui/field";
import { Textarea } from "#/client/shared/shadcn/components/ui/textarea";

export function NoShowDialog() {
	const {
		isOpen,
		appointment,
		closeDialog,
		noShowNotes,
		setNoShowNotes,
		handleConfirm,
	} = useNoShowDialog();

	return (
		<AlertDialog
			open={isOpen}
			onOpenChange={(nextOpen) => {
				if (!nextOpen) closeDialog();
			}}
		>
			<AlertDialogContent className="sm:max-w-md">
				<AlertDialogHeader>
					<AlertDialogTitle className="flex items-center gap-2 text-destructive">
						<UserX className="size-4" aria-hidden="true" />
						<span>บันทึกไม่มาตามนัด</span>
					</AlertDialogTitle>
					<AlertDialogDescription className="text-sm leading-relaxed">
						ยืนยันบันทึกว่า{" "}
						<span className="font-semibold text-foreground">
							{appointment?.petName}
						</span>{" "}
						({appointment?.ownerName}) ไม่ได้มาตามนัด{" "}
						<span className="font-mono">{appointment?.appointmentNumber}</span>
					</AlertDialogDescription>
				</AlertDialogHeader>

				<Field className="gap-2">
					<AppFieldLabel htmlFor="no-show-notes">
						หมายเหตุการติดต่อ / สาเหตุ
					</AppFieldLabel>
					<Textarea
						id="no-show-notes"
						rows={3}
						value={noShowNotes}
						onChange={(e) => setNoShowNotes(e.target.value)}
						placeholder="เช่น โทรติดตาม 2 ครั้งไม่รับสาย / แจ้งเลื่อนวันหลัง"
					/>
					<AppFieldDescription>
						หลังบันทึกแล้ว ช่วงเวลาของสัตวแพทย์จะถูกคืนสิทธิ์เป็นสล็อตว่าง
						และยังสามารถสร้างนัดใหม่เชื่อมจากใบนัดเดิมได้
					</AppFieldDescription>
				</Field>

				<AlertDialogFooter>
					<AlertDialogCancel>ยกเลิก</AlertDialogCancel>
					<Button type="button" variant="destructive" onClick={handleConfirm}>
						บันทึกไม่มาตามนัด
					</Button>
				</AlertDialogFooter>
			</AlertDialogContent>
		</AlertDialog>
	);
}
