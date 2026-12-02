import { createFileRoute } from "@tanstack/react-router";
import { AppUnderDevelopmentScreen } from "#/client/core/screens/app-under-development.screen";

export const Route = createFileRoute("/_private/staff/leaves/")({
	staticData: {
		underDevelopment: {
			title: "การลาหยุด",
			description:
				"บริหารคำขอลาป่วย ลากิจ ลาพักร้อน การอนุมัติวันลา และการกันสล็อตตารางนัดหมาย",
			domainLabel: "Domain 06 · บุคลากรและปฏิบัติการ",
			highlights: [
				"บันทึกและติดตามคำขอลาของพนักงานพร้อมประเภทการลาและช่วงเวลาเริ่มต้น–สิ้นสุด",
				"รองรับการพิจารณาอนุมัติหรือไม่อนุมัติคำขอลาโดยเจ้าของคลินิก",
				"กันช่วงเวลาสัตวแพทย์ไม่ให้รับนัดทับวันลาที่อนุมัติแล้ว พร้อมแจ้งเตือนนัดเดิมที่กระทบ",
			],
		},
	},
	component: AppUnderDevelopmentScreen,
});
