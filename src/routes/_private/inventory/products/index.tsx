import { createFileRoute } from "@tanstack/react-router";
import { AppUnderDevelopmentScreen } from "#/client/core/screens/app-under-development.screen";

export const Route = createFileRoute("/_private/inventory/products/")({
	staticData: {
		underDevelopment: {
			title: "สินค้าและล็อต",
			description:
				"บริหารทะเบียนยา วัคซีน เวชภัณฑ์ สินค้า OTC การแปลงหน่วยนับ และล็อตวันหมดอายุ (FEFO)",
			domainLabel: "Domain 04 · ห้องยาและคลังเวชภัณฑ์",
			highlights: [
				"จัดการข้อมูลยา วัคซีน เวชภัณฑ์ และสินค้า OTC พร้อมเงื่อนไขจัดเก็บและราคาขายมาตรฐาน",
				"กำหนดหน่วยสั่งซื้อและหน่วยจ่ายจริง (Dual UOM) พร้อมจุดสั่งซื้อ (Reorder Point)",
				"ติดตามยอดคงเหลือรายล็อต วันหมดอายุ ล็อตใกล้หมดอายุ และสถานะกักกันรอตรวจสอบ",
			],
		},
	},
	component: AppUnderDevelopmentScreen,
});
