import { createFileRoute } from "@tanstack/react-router";
import { AppUnderDevelopmentScreen } from "#/client/core/screens/app-under-development.screen";

export const Route = createFileRoute("/_private/staff/schedules/")({
	staticData: {
		underDevelopment: {
			title: "ตารางเวรปฏิบัติงาน",
			description:
				"กำหนดตารางเข้าเวรประจำสัปดาห์และเวรเฉพาะวันของสัตวแพทย์และบุคลากรคลินิก",
			domainLabel: "Domain 06 · บุคลากรและปฏิบัติการ",
			highlights: [
				"ตั้งค่าตารางเวรประจำสัปดาห์ (Recurring Weekly) และเวรระบุวันที่เฉพาะเจาะจง",
				"เชื่อมโยงช่วงเวลาเข้าตรวจของสัตวแพทย์เข้าสู่ระบบจองนัดหมายอัตโนมัติ",
				"รองรับการเปิด–ปิดใช้งานตารางเวรตามช่วงวันที่ที่มีผลบังคับใช้จริง",
			],
		},
	},
	component: AppUnderDevelopmentScreen,
});
