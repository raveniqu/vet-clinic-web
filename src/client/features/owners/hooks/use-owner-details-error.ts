import { useParams } from "@tanstack/react-router";
import { useMemo } from "react";
import type {
	AppErrorCopyOverride,
	AppErrorKind,
} from "#/client/shared/helpers/app-error";
import { classifyAppError } from "#/client/shared/helpers/app-error";
import { useAppErrorState } from "#/client/shared/hooks/use-app-error-state";
import { useOwnerDetailsErrorContext } from "../contexts/owner-details-error.context";

const OWNER_DETAILS_ERROR_OVERRIDES: Partial<
	Record<AppErrorKind, AppErrorCopyOverride>
> = {
	upstream: {
		title: "ไม่สามารถโหลดข้อมูลเจ้าของสัตว์เลี้ยงได้",
		description:
			"บริการหลักตอบกลับข้อมูลไม่ถูกต้องหรือยังไม่พร้อมใช้งานชั่วคราว กรุณาลองโหลดข้อมูลใหม่อีกครั้ง หรือกลับไปหน้ารายชื่อเจ้าของ",
	},
	unauthorized: {
		description: "กรุณาเข้าสู่ระบบใหม่อีกครั้งเพื่อดูประวัติและรายละเอียดเจ้าของสัตว์เลี้ยง",
	},
	forbidden: {
		title: "คุณไม่มีสิทธิ์เข้าถึงข้อมูลเจ้าของสัตว์เลี้ยงรายนี้",
		description:
			"บัญชีผู้ใช้งานปัจจุบันไม่ได้รับอนุญาตให้เปิดดูประวัติเจ้าของสัตว์เลี้ยง กรุณาติดต่อผู้ดูแลระบบหรือกลับไปหน้ารายชื่อเจ้าของ",
	},
	unexpected: {
		title: "ไม่สามารถเปิดดูประวัติเจ้าของสัตว์เลี้ยงได้",
		description:
			"เกิดข้อผิดพลาดที่ไม่คาดคิดระหว่างโหลดข้อมูล กรุณาลองโหลดข้อมูลใหม่อีกครั้ง หรือกลับไปหน้ารายชื่อเจ้าของ",
	},
};

export function useOwnerDetailsError() {
	const { error, reset } = useOwnerDetailsErrorContext();
	const params = useParams({ strict: false });

	const rawOwnerId = typeof params.ownerId === "string" ? params.ownerId : "";
	const ownerIdLabel = rawOwnerId ? `#${rawOwnerId}` : "ไม่ระบุรหัส";
	const ownerIdBadge = rawOwnerId ? `ID: #${rawOwnerId}` : undefined;

	const presentation = useMemo(
		() =>
			classifyAppError(error, {
				overrides: OWNER_DETAILS_ERROR_OVERRIDES,
			}),
		[error],
	);

	const state = useAppErrorState({
		reset,
		presentation,
	});

	return {
		ownerIdLabel,
		ownerIdBadge,
		presentation,
		...state,
	};
}
