import { createFileRoute } from "@tanstack/react-router";
import { AppUnderDevelopmentScreen } from "#/client/core/screens/app-under-development.screen";

export const Route = createFileRoute("/_private/appointments/")({
	staticData: {
		underDevelopment: {
			title: "ตารางนัดหมาย",
			description:
				"จอง แก้ไข เลื่อนนัด และติดตามการยืนยันนัดตามตารางเวรสัตวแพทย์ พร้อมคิวโทรตามนัดซ้ำ",
			domainLabel: "Domain 02 · นัดหมายและคิว",
			highlights: [
				"จองนัดหมายล่วงหน้าพร้อมตรวจเวลาทำการ ตารางเวร วันลา และช่วงบล็อกเวลาสัตวแพทย์",
				"ติดตามสถานะยืนยันนัดและประวัติแจ้งเตือนโดยเคารพความยินยอม PDPA ของเจ้าของ",
				"รวมคิวโทรติดตามนัดซ้ำและกำหนดฉีดวัคซีนที่ครบกำหนดหรือเลยกำหนดจากห้องตรวจ",
			],
		},
	},
	component: AppUnderDevelopmentScreen,
});
