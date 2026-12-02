import { createFileRoute } from "@tanstack/react-router";
import { AppUnderDevelopmentScreen } from "#/client/core/screens/app-under-development.screen";

export const Route = createFileRoute("/_private/inventory/stock-control/")({
	staticData: {
		underDevelopment: {
			title: "ปรับยอดและสมุดสต็อก",
			description:
				"ตรวจสอบสมุดความเคลื่อนไหวสินค้า (Stock Ledger) นับสต็อกจริง และขออนุมัติตัดจำหน่าย",
			domainLabel: "Domain 04 · ห้องยาและคลังเวชภัณฑ์",
			highlights: [
				"ดูสมุดบัญชีความเคลื่อนไหวสินค้าแบบ Append-only ตรวจสอบย้อนหลังได้ทุกรายการเข้า–ออก",
				"บันทึกผลตรวจนับสต็อกจริงและส่งคำขอปรับยอดเพิ่ม–ลดให้เจ้าของคลินิกอนุมัติ",
				"บันทึกรายการตัดจำหน่ายสินค้าหมดอายุหรือชำรุดเสียหายอย่างถูกต้องตามระบบคลัง",
			],
		},
	},
	component: AppUnderDevelopmentScreen,
});
