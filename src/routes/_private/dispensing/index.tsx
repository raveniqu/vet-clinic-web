import { createFileRoute } from "@tanstack/react-router";
import { AppUnderDevelopmentScreen } from "#/client/core/screens/app-under-development.screen";

export const Route = createFileRoute("/_private/dispensing/")({
	staticData: {
		underDevelopment: {
			title: "คิวจ่ายยา",
			description:
				"จัดจ่ายยาตามใบสั่งแพทย์ ตรวจคำเตือนแพ้ยา ตัดล็อตตามหลัก FEFO และพิมพ์ฉลากยา",
			domainLabel: "Domain 04 · ห้องยาและคลังเวชภัณฑ์",
			highlights: [
				"รับรายการใบสั่งยา (Rx) จากห้องตรวจโดยแสดงคำเตือนประวัติแพ้ยาของสัตว์เลี้ยง",
				"ตัดสต็อกตามล็อตที่ใกล้หมดอายุก่อน (FEFO) พร้อมป้องกันการจ่ายล็อตหมดอายุหรือถูกกักกัน",
				"รองรับการเบิกใช้วัคซีน/เวชภัณฑ์ในคลินิก พิมพ์ฉลากยา และส่งยอดจ่ายจริงไปคิดเงิน",
			],
		},
	},
	component: AppUnderDevelopmentScreen,
});
