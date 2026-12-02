import { createFileRoute } from "@tanstack/react-router";
import { AppUnderDevelopmentScreen } from "#/client/core/screens/app-under-development.screen";

export const Route = createFileRoute("/_private/approvals/")({
	staticData: {
		underDevelopment: {
			title: "รายการรออนุมัติ",
			description: "ศูนย์รวมคำขอที่รอเจ้าของคลินิกตรวจสอบและอนุมัติข้ามโดเมนในที่เดียว",
			domainLabel: "ศูนย์อนุมัติข้ามโดเมน",
			highlights: [
				"อนุมัติใบสั่งซื้อ (PO) และคำขอปรับปรุงยอด/ตัดจำหน่ายสต็อกสินค้า (Domain 04)",
				"ตรวจสอบและอนุมัติคำขอคืนเงิน ส่วนลดพิเศษ และการรับรองปิดยอดประจำวัน (Domain 05)",
				"พิจารณาอนุมัติคำขอลาหยุดของสัตวแพทย์และพนักงานพร้อมตรวจนัดที่ได้รับผลกระทบ (Domain 06)",
			],
		},
	},
	component: AppUnderDevelopmentScreen,
});
