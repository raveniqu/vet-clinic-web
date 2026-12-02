import { createFileRoute } from "@tanstack/react-router";
import { AppUnderDevelopmentScreen } from "#/client/core/screens/app-under-development.screen";

export const Route = createFileRoute("/_private/inventory/purchasing/")({
	staticData: {
		underDevelopment: {
			title: "จัดซื้อและตรวจรับ",
			description:
				"บริหารวงจรสั่งซื้อสินค้าจากผู้จำหน่าย ตั้งแต่สร้างใบสั่งซื้อ (PO) จนถึงตรวจรับเข้าคลัง (GR)",
			domainLabel: "Domain 04 · ห้องยาและคลังเวชภัณฑ์",
			highlights: [
				"สร้างใบสั่งซื้อ (PO) โดยดึงรายการสินค้าที่ต่ำกว่าจุดสั่งซื้อมาแนะนำอัตโนมัติ",
				"ส่งใบสั่งซื้อให้เจ้าของคลินิกตรวจสอบยอดและอนุมัติก่อนสั่งซื้อกับผู้จำหน่าย",
				"ตรวจรับสินค้าเข้าคลัง (GR) แบบรับบางส่วนหรือรับครบ พร้อมบันทึกล็อต วันหมดอายุ และต้นทุน",
			],
		},
	},
	component: AppUnderDevelopmentScreen,
});
