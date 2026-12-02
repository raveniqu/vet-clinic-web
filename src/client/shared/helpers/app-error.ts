import { parseRpcError } from "./rpc-error";

export type AppErrorKind =
	| "unauthorized"
	| "forbidden"
	| "not-found"
	| "upstream"
	| "validation"
	| "unexpected";

export type AppErrorTone = "warning" | "negative";

export type AppErrorPrimaryAction = "sign-in" | "home" | "retry";

export interface AppErrorPresentation {
	readonly kind: AppErrorKind;
	readonly tone: AppErrorTone;
	readonly badgeLabel: string;
	readonly title: string;
	readonly description: string;
	readonly primaryAction: AppErrorPrimaryAction;
	readonly technicalCode: string | null;
	readonly technicalMessage: string;
	readonly technicalStack: string | null;
}

export interface AppErrorCopyOverride {
	readonly title?: string;
	readonly description?: string;
}

export interface ClassifyAppErrorOptions {
	readonly overrides?: Partial<Record<AppErrorKind, AppErrorCopyOverride>>;
	readonly includeStack?: boolean;
}

const THAI_SCRIPT_PATTERN = /\p{Script=Thai}/u;

function extractTechnicalMessage(error: unknown): string {
	if (error instanceof Error && error.message.trim().length > 0) {
		return error.message.trim();
	}
	if (typeof error === "string" && error.trim().length > 0) {
		return error.trim();
	}
	return "Unknown error";
}

function extractTechnicalStack(
	error: unknown,
	includeStack: boolean,
): string | null {
	if (!includeStack || !(error instanceof Error) || !error.stack) {
		return null;
	}
	const trimmed = error.stack.trim();
	return trimmed.length > 0 ? trimmed : null;
}

function applyCopyOverride(
	base: AppErrorPresentation,
	overrides?: Partial<Record<AppErrorKind, AppErrorCopyOverride>>,
): AppErrorPresentation {
	const override = overrides?.[base.kind];
	if (!override) return base;

	return {
		...base,
		title: override.title ?? base.title,
		description: override.description ?? base.description,
	};
}

/**
 * Classifies unknown route/query/render errors into Thai UX presentation metadata
 * while keeping raw error metadata separate for collapsible technical diagnostics.
 */
export function classifyAppError(
	error: unknown,
	options?: ClassifyAppErrorOptions,
): AppErrorPresentation {
	const parsed = parseRpcError(error);
	const technicalCode = parsed?.code ?? null;
	const technicalMessage = extractTechnicalMessage(error);
	const includeStack =
		options?.includeStack ?? Boolean(import.meta.env?.DEV ?? false);
	const technicalStack = extractTechnicalStack(error, includeStack);

	let presentation: AppErrorPresentation;

	switch (technicalCode) {
		case "UNAUTHORIZED":
			presentation = {
				kind: "unauthorized",
				tone: "warning",
				badgeLabel: "ต้องเข้าสู่ระบบใหม่",
				title: "เซสชันการใช้งานหมดอายุหรือไม่ถูกต้อง",
				description: "กรุณาเข้าสู่ระบบใหม่อีกครั้งเพื่อใช้งานระบบคลินิกอย่างต่อเนื่อง",
				primaryAction: "sign-in",
				technicalCode,
				technicalMessage,
				technicalStack,
			};
			break;
		case "FORBIDDEN":
			presentation = {
				kind: "forbidden",
				tone: "warning",
				badgeLabel: "ไม่มีสิทธิ์เข้าถึง",
				title: "คุณไม่มีสิทธิ์เข้าถึงหน้านี้",
				description:
					"บัญชีผู้ใช้งานปัจจุบันไม่ได้รับอนุญาตให้เข้าถึงข้อมูลหรือฟังก์ชันในส่วนนี้ กรุณาติดต่อผู้ดูแลระบบหรือกลับไปยังหน้าที่ใช้งานได้",
				primaryAction: "home",
				technicalCode,
				technicalMessage,
				technicalStack,
			};
			break;
		case "NOT_FOUND":
			presentation = {
				kind: "not-found",
				tone: "warning",
				badgeLabel: "ไม่พบข้อมูล",
				title: "ไม่พบข้อมูลที่ต้องการ",
				description: "ข้อมูลหรือรายการที่ร้องขออาจถูกลบ ย้ายตำแหน่ง หรือไม่มีอยู่ในระบบแล้ว",
				primaryAction: "home",
				technicalCode,
				technicalMessage,
				technicalStack,
			};
			break;
		case "UPSTREAM_SERVICE_ERROR":
			presentation = {
				kind: "upstream",
				tone: "negative",
				badgeLabel: "เชื่อมต่อบริการไม่ได้",
				title: "ไม่สามารถเชื่อมต่อบริการหลักได้ชั่วคราว",
				description:
					"บริการหลักยังไม่พร้อมใช้งานหรือตอบกลับไม่ถูกต้องชั่วคราว กรุณาลองโหลดข้อมูลใหม่อีกครั้งในอีกสักครู่",
				primaryAction: "retry",
				technicalCode,
				technicalMessage,
				technicalStack,
			};
			break;
		case "DOMAIN_VALIDATION_ERROR":
		case "CONFLICT":
		case "INVALID_STATE_TRANSITION":
		case "UNPROCESSABLE_ENTITY": {
			const detail = parsed?.detail ?? "";
			const hasThaiDetail =
				detail.length > 0 && THAI_SCRIPT_PATTERN.test(detail);
			presentation = {
				kind: "validation",
				tone: "warning",
				badgeLabel: "ข้อมูลไม่สอดคล้อง",
				title: "ไม่สามารถดำเนินการตามคำขอนี้ได้",
				description: hasThaiDetail
					? detail
					: "คำขอนี้ไม่ผ่านเงื่อนไขหรือสถานะของข้อมูลในระบบ กรุณาตรวจสอบข้อมูลแล้วลองใหม่อีกครั้ง",
				primaryAction: "retry",
				technicalCode,
				technicalMessage,
				technicalStack,
			};
			break;
		}
		default:
			presentation = {
				kind: "unexpected",
				tone: "negative",
				badgeLabel: "เกิดข้อผิดพลาด",
				title: "เกิดข้อผิดพลาดที่ไม่คาดคิด",
				description:
					"ระบบไม่สามารถแสดงผลหน้านี้ได้ในขณะนี้ กรุณาลองโหลดใหม่อีกครั้ง หรือกลับไปยังหน้าหลัก",
				primaryAction: "retry",
				technicalCode,
				technicalMessage,
				technicalStack,
			};
			break;
	}

	return applyCopyOverride(presentation, options?.overrides);
}

/**
 * Formats complete diagnostic details for clipboard copying.
 */
export function formatAppErrorTechnicalDetails(
	presentation: AppErrorPresentation,
	pathname?: string,
): string {
	const lines: string[] = [
		`Code: ${presentation.technicalCode ?? "UNEXPECTED_ERROR"}`,
		`Message: ${presentation.technicalMessage}`,
	];

	if (pathname) {
		lines.push(`Path: ${pathname}`);
	}

	if (presentation.technicalStack) {
		lines.push(`Stack:\n${presentation.technicalStack}`);
	}

	return lines.join("\n");
}
