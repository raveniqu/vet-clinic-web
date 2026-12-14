import { AppAlert } from "#/client/shared/components/app-alert";

export function AppointmentImpactBanner() {
	return (
		<AppAlert
			alertType="warning"
			title="พบ 5 นัดหมายได้รับผลกระทบจากวันลา / บล็อกเวลา / วันหยุดคลินิก"
			description="ม็อคค่า (หมอสมศักดิ์), เจ้าร็อคกี้ (หมอสมศักดิ์), ปุยฝ้าย (หมอสมศักดิ์) และอีก 2 นัด · 1 เคสต้องโทรแจ้งด้วยตนเอง (ไม่ยินยอมรับข้อความ)"
		/>
	);
}
