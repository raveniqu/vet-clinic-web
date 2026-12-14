import { useForm, useSelector } from "@tanstack/react-form";
import { useNavigate, useSearch } from "@tanstack/react-router";
import type { KeyboardEvent, SubmitEvent } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import {
	SignInMutationError,
	useSignInMutation,
} from "#/client/caches/auth/mutates/sign-in.mutate";
import {
	createZodStepValidatorErrors,
	extractFormErrorMessage,
} from "#/client/shared/components/app-form";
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
	persistRememberedUsername,
	readRememberedUsername,
	signInFormSchema,
} from "../models/sign-in.model";

function mapAuthErrorToPresentation(
	error: SignInMutationError,
): SignInErrorState {
	switch (error.code) {
		case "ACCOUNT_LOCKED":
			return {
				title: "บัญชีผู้ใช้งานถูกระงับชั่วคราว",
				description:
					"บัญชีนี้ยังไม่สามารถเข้าใช้งานได้ในขณะนี้ กรุณาติดต่อผู้ดูแลระบบประจำคลินิกเพื่อตรวจสอบสิทธิ์",
				focusField: "username",
			};
		case "INVALID_CREDENTIALS":
			return {
				title: "รหัสพนักงานหรือรหัสผ่านไม่ถูกต้อง",
				description:
					"กรุณาตรวจสอบรหัสพนักงาน/ชื่อผู้ใช้และรหัสผ่านอีกครั้ง หรือกดลืมรหัสผ่านเพื่อติดต่อผู้ดูแลระบบ",
				focusField: "password",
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
	const { mutateAsync: executeSignIn, isPending: isMockPending } =
		useSignInMutation();

	const usernameInputRef = useRef<HTMLInputElement | null>(null);
	const passwordInputRef = useRef<HTMLInputElement | null>(null);
	const hasEditedUsernameRef = useRef(false);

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
				});

				persistRememberedUsername(parsed.username, parsed.rememberUsername);

				const safeTarget = redirectPath === "/sign-in" ? "/" : redirectPath;

				if (safeTarget === "/") {
					await navigate({ to: "/" });
					return;
				}
				await navigate({ href: safeTarget });
			} catch (error) {
				if (error instanceof SignInMutationError) {
					const presentation = mapAuthErrorToPresentation(error);
					setAuthError(presentation);
					setPendingFocusField(presentation.focusField);
					return;
				}

				setAuthError({
					title: "ไม่สามารถเข้าสู่ระบบได้ในขณะนี้",
					description: "เกิดข้อผิดพลาดระหว่างตรวจสอบข้อมูล กรุณาลองใหม่อีกครั้ง",
					focusField: "username",
				});
				setPendingFocusField("username");
			}
		},
	});

	const isFormSubmitting = useSelector(
		form.store,
		(state) => state.isSubmitting,
	);
	const isSubmitting = isFormSubmitting || isMockPending;

	useEffect(() => {
		if (isSubmitting || !pendingFocusField) {
			return;
		}
		focusByFieldName(pendingFocusField);
		setPendingFocusField(null);
	}, [isSubmitting, pendingFocusField, focusByFieldName]);

	useEffect(() => {
		const remembered = readRememberedUsername();
		if (!remembered || hasEditedUsernameRef.current) {
			return;
		}
		form.setFieldValue("username", remembered);
		form.setFieldValue("rememberUsername", true);
	}, [form]);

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
			hasEditedUsernameRef.current = true;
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
