import { createFileRoute } from "@tanstack/react-router";
import { WorkSpaceScreen } from "#/client/features/workspace/screen";

export const Route = createFileRoute("/_private/")({
	staticData: {
		underDevelopment: {
			title: "ภาพรวมวันนี้",
			description:
				"ศูนย์รวมชีพจรคลินิกรายวัน แสดงนัดหมาย ผลแล็บรอตรวจ ยาใกล้หมด และยอดรายได้วันนี้",
			domainLabel: "ภาพรวมคลินิกรายวัน",
			highlights: [
				"สรุปนัดหมายวันนี้ เคส Walk-in เร่งด่วน/ฉุกเฉิน และสถานะห้องตรวจแบบเรียลไทม์",
				"ติดตามนัดหมายประจำวัน รายการแล็บรอรับรองผล และคิวจัดจ่ายยาที่ค้างอยู่",
				"แจ้งเตือนสต็อกยาต่ำกว่าจุดสั่งซื้อ ใกล้หมดอายุ และสรุปรายได้ประจำวัน",
			],
		},
	},
	component: WorkSpaceScreen,
});
