import { FilePenLine, Loader2, Play } from "lucide-react";
import { useEncounterDiagnosticsStatusBanner } from "#/client/features/encounters/hooks/use-encounter-diagnostics-status-banner";
import { AppAlert } from "#/client/shared/components/app-alert";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";

export function EncounterDiagnosticsStatusBanner() {
	const {
		petName,
		encounterNumber,
		encounterStatus,
		cancellationReason,
		capabilities,
		summaryMetrics,
		isTransitioningStatus,
		openDocumentsAmendmentsTab,
		resumeFromHold,
	} = useEncounterDiagnosticsStatusBanner();

	if (capabilities.isPetDeceased) {
		return (
			<AppAlert
				alertType="negative"
				title="สัตว์เลี้ยงมีสถานะเสียชีวิตแล้ว"
				description={`ระบบปิดการสั่งตรวจรายการใหม่สำหรับ ${petName} โดยยังคงเปิดดูผลตรวจและไฟล์แนบเดิมย้อนหลังได้ตามปกติ`}
			/>
		);
	}

	if (capabilities.isCancelled) {
		return (
			<AppAlert
				alertType="warning"
				title="เคสตรวจรักษานี้ถูกยกเลิกแล้ว"
				description={
					cancellationReason
						? `อยู่ในโหมดอ่านอย่างเดียว (${cancellationReason}) ไม่สามารถสั่งตรวจหรือแก้ไขผลตรวจได้`
						: "อยู่ในโหมดอ่านอย่างเดียว ไม่สามารถสั่งตรวจหรือแก้ไขผลตรวจได้"
				}
			/>
		);
	}

	if (capabilities.isClosed) {
		const hasPendingPostClose = summaryMetrics.pendingCount > 0;
		return (
			<AppAlert
				alertType={hasPendingPostClose ? "warning" : "info"}
				title={
					hasPendingPostClose
						? `ปิดเคส ${encounterNumber} แล้ว — ยังคงบันทึกและรับรองผลตรวจที่ค้างอยู่ได้`
						: `ปิดเคส ${encounterNumber} แล้ว — ผลตรวจทุกรายการเสร็จสมบูรณ์`
				}
				description={
					<p className="leading-relaxed">
						{hasPendingPostClose
							? "สามารถอัปเดตผลตรวจ แนบไฟล์ และรับรองผลรายการที่ยังไม่ปิดผลได้โดยไม่ปลดล็อกเวชระเบียนเดิม หากผลตรวจใหม่ส่งผลต่อแผนรักษาให้บันทึกการแก้ไขย้อนหลังเพิ่มเติม"
							: "หากต้องการชี้แจงหรือปรับปรุงบันทึกเวชระเบียนเพิ่มเติมหลังได้รับผลตรวจ สามารถบันทึกผ่านแท็บเอกสารและการแก้ไขย้อนหลัง"}
					</p>
				}
				actions={
					<Button
						type="button"
						size="xs"
						variant="ghost"
						className={BUTTON_TRANSLUCENT_HOVER}
						onClick={openDocumentsAmendmentsTab}
					>
						<FilePenLine data-icon="inline-start" aria-hidden="true" />
						<span>ไปยังเอกสารและการแก้ไขย้อนหลัง</span>
					</Button>
				}
			/>
		);
	}

	if (summaryMetrics.hasCriticalUnreviewed) {
		return (
			<AppAlert
				alertType="negative"
				title={`พบผลตรวจค่าวิกฤตเร่งด่วน (${summaryMetrics.criticalOrderCount} รายการ)`}
				description="มีรายการผลตรวจที่พบค่าวิกฤตและยังรอสัตวแพทย์รับรองผล กรุณาตรวจสอบรายละเอียดและพิจารณาดำเนินการรักษาทันที"
			/>
		);
	}

	if (encounterStatus === "WAITING_RESULTS") {
		return (
			<AppAlert
				alertType="warning"
				title="เคสกำลังพักคิวรอผลตรวจวินิจฉัย"
				description={
					<p className="leading-relaxed">
						สามารถบันทึกผลตรวจและแนบไฟล์ระหว่างพักคิวได้
						และเมื่อผลตรวจพร้อมแล้วให้กดเรียกคิวกลับเข้าตรวจต่อ
					</p>
				}
				actions={
					capabilities.canToggleQueueHold ? (
						<Button
							type="button"
							size="xs"
							variant="ghost"
							className={BUTTON_TRANSLUCENT_HOVER}
							disabled={isTransitioningStatus}
							onClick={() => void resumeFromHold()}
						>
							{isTransitioningStatus ? (
								<Loader2
									className="animate-spin"
									data-icon="inline-start"
									aria-hidden="true"
								/>
							) : (
								<Play data-icon="inline-start" aria-hidden="true" />
							)}
							<span>เรียกคิวกลับเข้าตรวจต่อ</span>
						</Button>
					) : null
				}
			/>
		);
	}

	if (summaryMetrics.allReviewed) {
		return (
			<AppAlert
				alertType="success"
				title="ผลตรวจวินิจฉัยทุกรายการได้รับการรับรองครบถ้วนแล้ว"
				description="สัตวแพทย์ตรวจและรับรองผลตรวจครบทุกรายการในเคสนี้ สามารถสรุปแผนรักษาหรือปิดเคสได้ตามขั้นตอน"
			/>
		);
	}

	if (capabilities.isVetAssistantMode) {
		return (
			<AppAlert
				alertType="ghost"
				title="สิทธิ์ผู้ช่วยสัตวแพทย์: เก็บตัวอย่าง บันทึกผล และแนบไฟล์"
				description={
					<p className="leading-relaxed">
						สามารถปรับขั้นเก็บตัวอย่าง กำลังตรวจวิเคราะห์ บันทึกค่าผลตรวจ
						และแนบไฟล์ได้สูงสุดที่สถานะรอสัตวแพทย์ตรวจผล
						ส่วนการสั่งตรวจและรับรองผลสงวนไว้สำหรับสัตวแพทย์หรือเจ้าของคลินิก
					</p>
				}
			/>
		);
	}

	if (summaryMetrics.pendingCount > 0) {
		return (
			<AppAlert
				alertType="info"
				title="ติดตามความคืบหน้าและรับรองผลตรวจวินิจฉัย"
				description={
					<p className="leading-relaxed">
						รายการตรวจในคลินิกควรติดตามและรับรองผลก่อนปิดเคส
						ส่วนรายการส่งแล็บภายนอกสามารถปิดเคสในวันตรวจและมารับรองผลในภายหลังได้
					</p>
				}
			/>
		);
	}

	return null;
}
