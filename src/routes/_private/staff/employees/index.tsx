import { createFileRoute } from "@tanstack/react-router";
import { AppUnderDevelopmentScreen } from "#/client/core/screens/app-under-development.screen";

export const Route = createFileRoute("/_private/staff/employees/")({
	staticData: {
		underDevelopment: {
			title: "พนักงานและใบอนุญาต",
			description:
				"บริหารทะเบียนบุคลากร สิทธิ์การใช้งาน 3 + 1 บทบาทตายตัว และใบอนุญาตประกอบวิชาชีพสัตวแพทย์",
			domainLabel: "Domain 06 · บุคลากรและปฏิบัติการ",
			highlights: [
				"เพิ่มและดูแลข้อมูลพนักงานพร้อมกำหนดบทบาท 3 + 1 (เคาน์เตอร์ / ผู้ช่วย / สัตวแพทย์ / เจ้าของ)",
				"ควบคุมสถานะการใช้งานบัญชีระบบโดยเก็บประวัติย้อนหลังในเวชระเบียนและบิลการเงิน",
				"จัดเก็บเลขที่ใบอนุญาตประกอบวิชาชีพสัตวแพทย์และแจ้งเตือนล่วงหน้าก่อนวันหมดอายุ",
			],
		},
	},
	component: AppUnderDevelopmentScreen,
});
