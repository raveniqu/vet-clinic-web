import { useCallback, useState } from "react";
import type {
	SignInCredentialsInput,
	SignInResponse,
} from "#/shared/schemas/auth.schema";
import type { SignInErrorState } from "../models/sign-in.model";

const MOCK_LATENCY_MS = 650;

export class MockSignInError extends Error {
	readonly presentation: SignInErrorState;

	constructor(presentation: SignInErrorState) {
		super(presentation.description);
		this.name = "MockSignInError";
		this.presentation = presentation;
	}
}

function wait(ms: number): Promise<void> {
	return new Promise((resolve) => {
		window.setTimeout(resolve, ms);
	});
}

/**
 * Client-side mock sign-in adapter while backend & Server Function auth are pending.
 * Replace this hook with a TanStack Query mutation in `client/caches/auth/` when ready.
 */
export function useSignInMock() {
	const [isPending, setIsPending] = useState(false);

	const executeSignIn = useCallback(
		async (credentials: SignInCredentialsInput): Promise<SignInResponse> => {
			setIsPending(true);
			try {
				await wait(MOCK_LATENCY_MS);

				const normalizedUsername = credentials.username.trim();
				if (normalizedUsername.toLowerCase() === "locked") {
					throw new MockSignInError({
						title: "บัญชีผู้ใช้งานถูกระงับชั่วคราว",
						description:
							"บัญชีนี้ยังไม่สามารถเข้าใช้งานได้ในขณะนี้ กรุณาติดต่อผู้ดูแลระบบประจำคลินิกเพื่อตรวจสอบสิทธิ์",
						focusField: "username",
					});
				}

				if (credentials.password.toLowerCase().startsWith("wrong")) {
					throw new MockSignInError({
						title: "รหัสพนักงานหรือรหัสผ่านไม่ถูกต้อง",
						description:
							"กรุณาตรวจสอบรหัสพนักงาน/ชื่อผู้ใช้และรหัสผ่านอีกครั้ง หรือกดลืมรหัสผ่านเพื่อติดต่อผู้ดูแลระบบ",
						focusField: "password",
					});
				}

				return {
					staffId: "STAFF-MOCK-001",
					username: normalizedUsername,
					displayName: `เจ้าหน้าที่ (${normalizedUsername})`,
					roleLabel: "สัตวแพทย์ / เจ้าหน้าที่คลินิก",
				};
			} finally {
				setIsPending(false);
			}
		},
		[],
	);

	return {
		executeSignIn,
		isPending,
	};
}
