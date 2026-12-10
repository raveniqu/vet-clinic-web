import { ClipboardCheck } from "lucide-react";
import { useCheckInPriorityDialog } from "#/client/features/appointments-old/hooks/use-check-in-priority-dialog";
import {
	AppFieldDescription,
	AppFieldLabel,
} from "#/client/shared/components/app-field";
import { AppToggleGroupItem } from "#/client/shared/components/app-toggle-group";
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
import { Field, FieldGroup } from "#/client/shared/shadcn/components/ui/field";
import {
	Item,
	ItemContent,
	ItemDescription,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";
import { Textarea } from "#/client/shared/shadcn/components/ui/textarea";
import { ToggleGroup } from "#/client/shared/shadcn/components/ui/toggle-group";

export function CheckInPriorityDialog() {
	const {
		isOpen,
		appointment,
		vetName,
		closeDialog,
		priorityLevel,
		priorityOptions,
		handlePriorityChange,
		notes,
		setNotes,
		handleConfirm,
	} = useCheckInPriorityDialog();

	return (
		<AlertDialog
			open={isOpen}
			onOpenChange={(nextOpen) => {
				if (!nextOpen) closeDialog();
			}}
		>
			<AlertDialogContent className="sm:max-w-lg">
				<AlertDialogHeader>
					<AlertDialogTitle className="flex items-center gap-2">
						<ClipboardCheck
							className="size-4 text-primary"
							aria-hidden="true"
						/>
						<span>เช็คอินเข้าคิวคลินิก</span>
					</AlertDialogTitle>
					<AlertDialogDescription className="text-sm leading-relaxed">
						ระบบจะสร้างบัตรคิว{" "}
						<span className="font-mono font-medium text-foreground">Q-NNN</span>{" "}
						และเปลี่ยนสถานะนัดหมายเป็น “มาถึงคลินิกแล้ว”
					</AlertDialogDescription>
				</AlertDialogHeader>

				{appointment ? (
					<div className="flex flex-col gap-4">
						<Item variant="muted" className="p-4">
							<ItemContent className="gap-2">
								<ItemTitle className="text-sm font-semibold">
									{appointment.petName} · {appointment.ownerName}
								</ItemTitle>
								<ItemDescription className="text-sm leading-relaxed">
									เลขที่นัด{" "}
									<span className="font-mono">
										{appointment.appointmentNumber}
									</span>{" "}
									· {vetName}
								</ItemDescription>
							</ItemContent>
						</Item>

						<FieldGroup className="gap-4">
							<Field className="gap-2">
								<AppFieldLabel>ระดับความเร่งด่วนในการรับบริการ</AppFieldLabel>
								<ToggleGroup
									value={[priorityLevel]}
									onValueChange={handlePriorityChange}
									spacing={2}
									className="flex-wrap"
								>
									{priorityOptions.map((option) => (
										<AppToggleGroupItem key={option.value} value={option.value}>
											{option.label}
										</AppToggleGroupItem>
									))}
								</ToggleGroup>
							</Field>

							<Field className="gap-2">
								<AppFieldLabel htmlFor="check-in-notes">
									บันทึกหน้าเคาน์เตอร์ (ส่งต่อให้พยาบาล/หมอ)
								</AppFieldLabel>
								<Textarea
									id="check-in-notes"
									rows={2}
									value={notes}
									onChange={(e) => setNotes(e.target.value)}
									placeholder="เช่น มาถึงตรงเวลา / อดอาหารมาเรียบร้อยก่อนตรวจเลือด"
								/>
								<AppFieldDescription>
									ข้อมูลความเร่งด่วนจะถูกส่งต่อไปยังบอร์ดจัดการคิวอัตโนมัติ
								</AppFieldDescription>
							</Field>
						</FieldGroup>
					</div>
				) : null}

				<AlertDialogFooter>
					<AlertDialogCancel>ยกเลิก</AlertDialogCancel>
					<Button type="button" onClick={handleConfirm}>
						ออกบัตรคิว & เช็คอิน
					</Button>
				</AlertDialogFooter>
			</AlertDialogContent>
		</AlertDialog>
	);
}
