import { FilePenLine, Info, Lock } from "lucide-react";
import { useEncounterMedicationsStatusBanner } from "#/client/features/encounters/hooks/use-encounter-medications-status-banner";
import { AppAlert } from "#/client/shared/components/app-alert";
import { Button } from "#/client/shared/shadcn/components/ui/button";

export function EncounterMedicationsStatusBanner() {
	const {
		petName,
		cancellationReason,
		isVetAssistantReadOnly,
		isClosed,
		isCancelled,
		isPetDeceased,
		openDocumentsAmendmentsTab,
	} = useEncounterMedicationsStatusBanner();

	if (isPetDeceased) {
		return (
			<AppAlert
				alertType="negative"
				title="สัตว์เลี้ยงมีสถานะเสียชีวิตแล้ว"
				description={`ระบบปิดการเพิ่มบริการ การเบิกยาใช้ในห้องตรวจ และใบสั่งยากลับบ้านใหม่สำหรับ ${petName} โดยยังคงเปิดดูประวัติเดิมย้อนหลังได้ตามปกติ`}
			/>
		);
	}

	if (isCancelled) {
		return (
			<AppAlert
				alertType="warning"
				title="เคสตรวจรักษานี้ถูกยกเลิกแล้ว"
				description={
					cancellationReason
						? `อยู่ในโหมดอ่านอย่างเดียว (${cancellationReason}) ไม่สามารถเพิ่มหรือแก้ไขรายการบริการและใบสั่งยาได้`
						: "อยู่ในโหมดอ่านอย่างเดียว ไม่สามารถเพิ่มหรือแก้ไขรายการบริการและใบสั่งยาได้"
				}
			/>
		);
	}

	if (isClosed) {
		return (
			<AppAlert
				alertType="info"
				title="เวชระเบียนลงนามปิดเคสแล้ว — ล็อกการแก้ไขรายการยาและบริการ"
				description={
					<div className="flex flex-wrap items-center justify-between gap-3">
						<span className="leading-relaxed">
							หากต้องการชี้แจงหรือปรับปรุงรายละเอียดใบสั่งยาหลังปิดเคส
							ให้บันทึกผ่านคำร้องแก้ไขเพิ่มเติมในแท็บเอกสาร
						</span>
						<Button
							type="button"
							size="xs"
							variant="outline"
							onClick={openDocumentsAmendmentsTab}
						>
							<FilePenLine data-icon="inline-start" aria-hidden="true" />
							<span>ไปยังแท็บเอกสารและการแก้ไข</span>
						</Button>
					</div>
				}
			/>
		);
	}

	if (isVetAssistantReadOnly) {
		return (
			<AppAlert
				alertType="ghost"
				title="มุมมองผู้ช่วยสัตวแพทย์ (อ่านอย่างเดียวสำหรับงานสั่งยา)"
				description={
					<span className="flex items-center gap-2 leading-relaxed">
						<Info className="size-4 shrink-0" aria-hidden="true" />
						<span>
							สามารถตรวจสอบรายการบริการ ยาที่ใช้ในห้องตรวจ
							และรายละเอียดใบสั่งยากลับบ้านเพื่อเตรียมประสานงานห้องยาได้
							ส่วนการสั่งยาและเพิ่มค่าบริการเป็นสิทธิ์ของสัตวแพทย์หรือเจ้าของคลินิก
						</span>
					</span>
				}
			/>
		);
	}

	return (
		<AppAlert
			alertType="info"
			title="ขอบเขตการบันทึกข้อมูลระยะแรกก่อนเปิดใช้งานระบบคลังและจ่ายยา"
			description={
				<span className="flex items-center gap-2 leading-relaxed">
					<Lock className="size-4 shrink-0" aria-hidden="true" />
					<span>
						การบันทึกยาใช้ในห้องตรวจและใบสั่งยากลับบ้านจะเก็บรหัสสินค้า ปริมาณ
						และวิธีใช้ตามโครงสร้างข้อมูลมาตรฐาน
						โดยยังไม่หักยอดล็อตในคลังยาจนกว่าหน้าคิวห้องจ่ายยาจะเปิดใช้งาน
					</span>
				</span>
			}
		/>
	);
}
