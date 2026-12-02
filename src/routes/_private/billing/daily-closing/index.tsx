import { createFileRoute } from "@tanstack/react-router";
import { AppUnderDevelopmentScreen } from "#/client/core/screens/app-under-development.screen";

export const Route = createFileRoute("/_private/billing/daily-closing/")({
	staticData: {
		underDevelopment: {
			title: "ปิดยอดประจำวัน",
			description:
				"สรุปยอดรับชำระแยกช่องทาง กระทบยอดเงินสดและสลิปจริง และส่งเจ้าของคลินิกรับรอง",
			domainLabel: "Domain 05 · คิดเงินและชำระเงิน",
			highlights: [
				"สรุปยอดรับเงินแยกตามเงินสด พร้อมเพย์ โอนธนาคาร และบัตร หักด้วยยอดคืนเงินประจำวัน",
				"กรอกยอดเงินสดที่นับได้จริงและยอดรวมสลิปจริงเพื่อคำนวณผลต่าง (Variance) อัตโนมัติ",
				"ส่งรายการปิดยอดให้เจ้าของคลินิกตรวจสอบและกดรับรองหรือส่งกลับตรวจสอบเพิ่มเติม",
			],
		},
	},
	component: AppUnderDevelopmentScreen,
});
