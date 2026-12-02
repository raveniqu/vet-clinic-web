import { createFileRoute } from "@tanstack/react-router";
import { AppUnderDevelopmentScreen } from "#/client/core/screens/app-under-development.screen";

export const Route = createFileRoute("/_private/inventory/suppliers/")({
	staticData: {
		underDevelopment: {
			title: "ผู้จำหน่าย",
			description: "บริหารทะเบียนบริษัทและร้านค้าผู้จำหน่ายยา วัคซีน เวชภัณฑ์ และอาหารสัตว์",
			domainLabel: "Domain 04 · ห้องยาและคลังเวชภัณฑ์",
			highlights: [
				"จัดเก็บชื่อบริษัท เลขประจำตัวผู้เสียภาษี ช่องทางติดต่อ และผู้ประสานงานหลัก",
				"กำหนดเงื่อนไขเครดิต (Credit Terms) สำหรับใช้ประกอบการสั่งซื้อและตรวจรับสินค้า",
				"เปิด–ปิดการใช้งานผู้จำหน่ายโดยคงประวัติใบสั่งซื้อและรับสินค้าเดิมไว้ครบถ้วน",
			],
		},
	},
	component: AppUnderDevelopmentScreen,
});
