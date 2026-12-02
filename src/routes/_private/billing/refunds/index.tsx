import { createFileRoute } from "@tanstack/react-router";
import { AppUnderDevelopmentScreen } from "#/client/core/screens/app-under-development.screen";

export const Route = createFileRoute("/_private/billing/refunds/")({
	staticData: {
		underDevelopment: {
			title: "คืนเงินและยกเลิกบิล",
			description:
				"ควบคุมการยกเลิกบิลที่ยังไม่ชำระและคำขอคืนเงินสำหรับบิลที่รับชำระแล้วผ่านการอนุมัติ",
			domainLabel: "Domain 05 · คิดเงินและชำระเงิน",
			highlights: [
				"ยกเลิกใบแจ้งหนี้สถานะรอชำระเงิน (VOIDED) พร้อมบันทึกเหตุผลและร่องรอยตรวจสอบ",
				"สร้างคำขอคืนเงิน (RFD) อ้างอิงบิลที่ชำระแล้วโดยห้ามลบหรือแก้ไขบิลเดิม",
				"ส่งคำขอให้เจ้าของคลินิกอนุมัติ พร้อมบันทึกช่องทางคืนเงินเพื่อหักยอดในปิดยอดประจำวัน",
			],
		},
	},
	component: AppUnderDevelopmentScreen,
});
