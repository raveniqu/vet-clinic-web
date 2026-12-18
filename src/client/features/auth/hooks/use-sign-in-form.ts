import { useForm, useSelector } from "@tanstack/react-form";
import { useNavigate, useSearch } from "@tanstack/react-router";
import type { KeyboardEvent, SubmitEvent } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useSignInMutation } from "#/client/caches/auth/mutates/sign-in.mutate";
import {
	createZodStepValidatorErrors,
	extractFormErrorMessage,
} from "#/client/shared/components/app-form";
import { parseRpcError } from "#/client/shared/helpers/rpc-error";
import {
	authRouteSearchSchema,
	resolvePostSignInPath,
} from "../models/auth-route-search.model";
import type {
	SignInErrorState,
	SignInFocusField,
} from "../models/sign-in.model";
import {
	INITIAL_SIGN_IN_FORM_VALUES,
	signInFormSchema,
} from "../models/sign-in.model";

function mapAuthErrorToPresentation(error: unknown): SignInErrorState {
	const parsed = parseRpcError(error);

	switch (parsed?.code) {
		case "UNAUTHORIZED":
			return {
				title: "ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง",
				description:
					"กรุณาตรวจสอบชื่อผู้ใช้ (Username) และรหัสผ่านอีกครั้ง หรือกดลืมรหัสผ่านเพื่อติดต่อผู้ดูแลระบบ",
				focusField: "password",
			};
		case "FORBIDDEN":
			return {
				title: "บัญชีนี้ไม่มีสิทธิ์เข้าใช้งานระบบ",
				description:
					"บัญชีผู้ใช้งานนี้ถูกระงับหรือยังไม่ได้รับอนุญาต กรุณาติดต่อผู้ดูแลระบบประจำคลินิก",
				focusField: "username",
			};
		case "DOMAIN_VALIDATION_ERROR":
		case "UNPROCESSABLE_ENTITY":
			return {
				title: "ข้อมูลเข้าสู่ระบบไม่ถูกต้อง",
				description: "กรุณาตรวจสอบชื่อผู้ใช้และรหัสผ่านแล้วลองใหม่อีกครั้ง",
				focusField: "username",
			};
		case "UPSTREAM_SERVICE_ERROR":
			return {
				title: "ไม่สามารถเชื่อมต่อบริการยืนยันตัวตนได้ชั่วคราว",
				description: "ระบบหลักยังไม่พร้อมใช้งานในขณะนี้ กรุณาลองใหม่อีกครั้งในอีกสักครู่",
				focusField: "username",
			};
		default:
			return {
				title: "ไม่สามารถเข้าสู่ระบบได้ในขณะนี้",
				description: "เกิดข้อผิดพลาดระหว่างตรวจสอบข้อมูล กรุณาลองใหม่อีกครั้ง",
				focusField: "username",
			};
	}
}

function focusFieldElement(element: HTMLInputElement | null): void {
	if (!element) {
		return;
	}

	const prefersReducedMotion = window.matchMedia(
		"(prefers-reduced-motion: reduce)",
	).matches;
	element.focus({ preventScroll: true });
	element.scrollIntoView({
		behavior: prefersReducedMotion ? "auto" : "smooth",
		block: "center",
	});
}

export function useSignInForm() {
	const navigate = useNavigate();
	const rawSearch = useSearch({ strict: false });
	const { mutateAsync: executeSignIn, isPending: isSignInPending } =
		useSignInMutation();

	const usernameInputRef = useRef<HTMLInputElement | null>(null);
	const passwordInputRef = useRef<HTMLInputElement | null>(null);

	const [isPasswordVisible, setIsPasswordVisible] = useState(false);
	const [isCapsLockOn, setIsCapsLockOn] = useState(false);
	const [authError, setAuthError] = useState<SignInErrorState | null>(null);
	const [pendingFocusField, setPendingFocusField] =
		useState<SignInFocusField | null>(null);

	const focusByFieldName = useCallback((field: SignInFocusField) => {
		focusFieldElement(
			field === "username"
				? usernameInputRef.current
				: passwordInputRef.current,
		);
	}, []);

	const parsedSearch = authRouteSearchSchema.safeParse(rawSearch);
	const redirectPath = resolvePostSignInPath(
		parsedSearch.success ? parsedSearch.data.redirect : undefined,
	);

	const form = useForm({
		defaultValues: INITIAL_SIGN_IN_FORM_VALUES,
		validators: {
			onSubmit: ({ value }) => {
				const fieldErrors = createZodStepValidatorErrors(
					signInFormSchema,
					value,
				);
				if (Object.keys(fieldErrors).length === 0) {
					return undefined;
				}
				return { fields: fieldErrors };
			},
		},
		onSubmitInvalid: ({ formApi, value }) => {
			const fieldErrors = formApi.getAllErrors().fields;
			const schemaErrors = createZodStepValidatorErrors(
				signInFormSchema,
				value,
			);
			if (fieldErrors.username || schemaErrors.username) {
				setPendingFocusField("username");
				return;
			}
			if (fieldErrors.password || schemaErrors.password) {
				setPendingFocusField("password");
			}
		},
		onSubmit: async ({ value }) => {
			setAuthError(null);
			const parsed = signInFormSchema.parse(value);

			try {
				await executeSignIn({
					username: parsed.username,
					password: parsed.password,
					rememberMe: parsed.rememberMe,
				});

				if (redirectPath === "/") {
					await navigate({ to: "/", replace: true });
					return;
				}
				await navigate({ href: redirectPath, replace: true });
			} catch (error) {
				const presentation = mapAuthErrorToPresentation(error);
				setAuthError(presentation);
				setPendingFocusField(presentation.focusField);
			}
		},
	});

	const isFormSubmitting = useSelector(
		form.store,
		(state) => state.isSubmitting,
	);
	const isSubmitting = isFormSubmitting || isSignInPending;

	useEffect(() => {
		if (isSubmitting || !pendingFocusField) {
			return;
		}
		focusByFieldName(pendingFocusField);
		setPendingFocusField(null);
	}, [isSubmitting, pendingFocusField, focusByFieldName]);

	const clearFieldSubmitError = useCallback(
		(fieldName: SignInFocusField) => {
			const meta = form.getFieldMeta(fieldName);
			if (!meta?.errorMap?.onSubmit) {
				return;
			}
			form.setFieldMeta(fieldName, (prev) => ({
				isValidating: prev?.isValidating ?? false,
				isTouched: prev?.isTouched ?? false,
				isBlurred: prev?.isBlurred ?? false,
				isDirty: prev?.isDirty ?? false,
				errorSourceMap: prev?.errorSourceMap ?? {},
				_arrayVersion: prev?._arrayVersion ?? 0,
				_pendingValidationsCount: prev?._pendingValidationsCount ?? 0,
				errorMap: { ...prev?.errorMap, onSubmit: undefined },
			}));
		},
		[form],
	);

	const handleUsernameChange = useCallback(
		(nextValue: string, onFieldChange: (value: string) => void) => {
			setAuthError(null);
			clearFieldSubmitError("username");
			onFieldChange(nextValue);
		},
		[clearFieldSubmitError],
	);

	const handlePasswordChange = useCallback(
		(nextValue: string, onFieldChange: (value: string) => void) => {
			setAuthError(null);
			clearFieldSubmitError("password");
			onFieldChange(nextValue);
		},
		[clearFieldSubmitError],
	);

	const handlePasswordKeyEvent = useCallback(
		(event: KeyboardEvent<HTMLInputElement>) => {
			setIsCapsLockOn(event.getModifierState("CapsLock"));
		},
		[],
	);

	const handlePasswordBlur = useCallback(() => {
		setIsCapsLockOn(false);
	}, []);

	const togglePasswordVisibility = useCallback(() => {
		setIsPasswordVisible((prev) => !prev);
	}, []);

	const handleFormSubmit = useCallback(
		(event: SubmitEvent<HTMLFormElement>) => {
			event.preventDefault();
			event.stopPropagation();
			void form.handleSubmit();
		},
		[form],
	);

	return {
		form,
		usernameInputRef,
		passwordInputRef,
		isPasswordVisible,
		isCapsLockOn,
		authError,
		isSubmitting,
		extractFormErrorMessage,
		handleUsernameChange,
		handlePasswordChange,
		handlePasswordKeyEvent,
		handlePasswordBlur,
		togglePasswordVisibility,
		handleFormSubmit,
	};
}
