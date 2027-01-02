import { Loader2, PhoneCall } from "lucide-react";
import { useAppointmentDetailConfirmationDialog } from "#/client/features/appointments/hooks/appointment/use-appointment-detail-confirmation-dialog";
import { AppAlert } from "#/client/shared/components/app-alert";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "#/client/shared/shadcn/components/ui/dialog";
import { FieldGroup } from "#/client/shared/shadcn/components/ui/field";

export function AppointmentDetailConfirmationDialog() {
	const {
		isOpen,
		formId,
		form,
		appointment,
		hasAutoNotificationConsent,
		options,
		isPending,
		closeDialog,
		handleOpenChange,
	} = useAppointmentDetailConfirmationDialog();

	return (
		<Dialog open={isOpen} onOpenChange={handleOpenChange}>
			<DialogContent className="sm:max-w-md">
				<DialogHeader>
					<DialogTitle className="flex items-center gap-2">
						<PhoneCall className="size-4 text-primary" aria-hidden="true" />
						<span>อัปเดตผลติดต่อ</span>
					</DialogTitle>
					<DialogDescription className="text-sm leading-relaxed">
						เลือกผลการติดต่อสำหรับ{" "}
						<span className="font-medium text-foreground">
							{appointment?.petName}
						</span>{" "}
						({appointment?.ownerName} · {appointment?.ownerPhone})
					</DialogDescription>
				</DialogHeader>

				{appointment ? (
					<form.AppForm>
						<form
							id={formId}
							className="flex flex-col gap-4"
							onSubmit={(event) => {
								event.preventDefault();
								event.stopPropagation();
								void form.handleSubmit();
							}}
						>
							{!hasAutoNotificationConsent ? (
								<AppAlert
									alertType="warning"
									title="ลูกค้าไม่รับข้อความอัตโนมัติ"
									description="กรุณาโทรติดต่อกับเจ้าของสัตว์เลี้ยงโดยตรงก่อนบันทึกผลติดต่อ"
								/>
							) : null}

							<FieldGroup className="gap-3">
								<form.AppField name="confirmationStatus">
									{(field) => (
										<field.RadioGroupField
											label="ผลการติดต่อลูกค้า"
											required
											columns={1}
											disabled={isPending}
											options={options}
										/>
									)}
								</form.AppField>
							</FieldGroup>
						</form>
					</form.AppForm>
				) : null}

				<DialogFooter>
					<Button
						type="button"
						variant="outline"
						size="sm"
						disabled={isPending}
						onClick={closeDialog}
					>
						ยกเลิก
					</Button>
					<Button
						type="submit"
						form={formId}
						size="sm"
						disabled={isPending}
						className="gap-2"
					>
						{isPending ? (
							<>
								<Loader2 className="size-4 animate-spin" aria-hidden="true" />
								<span>กำลังบันทึก...</span>
							</>
						) : (
							<span>บันทึกผลติดต่อ</span>
						)}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
