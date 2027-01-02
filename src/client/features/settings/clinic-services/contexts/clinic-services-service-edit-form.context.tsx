import type { FormValidateFn } from "@tanstack/react-form";
import { useStore } from "@tanstack/react-form";
import { useQuery } from "@tanstack/react-query";
import type { ChangeEvent, FormEvent, ReactNode } from "react";
import {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import { z } from "zod";
import { useUpdateServiceCatalogMutation } from "#/client/caches/core/mutates/update-service-catalog.mutate";
import { getClinicProfileQuery } from "#/client/caches/core/queries/get-clinic-profile.query";
import { useAppForm } from "#/client/shared/components/app-form";
import {
	createStepFormSubmitValidator,
	useFormErrors,
	useFormValues,
} from "#/client/shared/hooks/use-multi-step-form";
import type { ServiceCatalogStatusDto } from "#/shared/schemas/core/core-enums.schema";
import {
	SERVICE_BUFFER_MAX_MINUTES,
	SERVICE_DESCRIPTION_MAX_LENGTH,
	SERVICE_DURATION_MAX_MINUTES,
	SERVICE_DURATION_MIN_MINUTES,
	SERVICE_NAME_MAX_LENGTH,
} from "#/shared/schemas/core/core-enums.schema";
import { updateServiceCatalogInputSchema } from "#/shared/schemas/core/core-inputs.schema";
import type { ServiceCatalogItemDto } from "#/shared/schemas/core/core-responses.schema";
import { sanitizeIntegerInput } from "../helpers/clinic-services.helper";
import {
	CLINIC_SERVICE_EDIT_FORM_ID,
	DURATION_PRESET_MINUTES,
	SERVICE_CATALOG_STATUS_OPTIONS,
} from "../models/clinic-services.model";
import { useClinicServicesBrowserContext } from "./clinic-services-browser.context";

type ServiceEditFormValues = {
	serviceName: string;
	serviceCategoryId: string;
	description: string;
	defaultDurationMinutes: string;
	preBufferMinutes: string;
	postBufferMinutes: string;
	requiresAppointment: boolean;
	requiresVeterinarian: boolean;
	isTaxable: boolean;
	status: ServiceCatalogStatusDto;
};

const SERVICE_EDIT_FIELD_KEYS = [
	"serviceName",
	"serviceCategoryId",
	"description",
	"defaultDurationMinutes",
	"preBufferMinutes",
	"postBufferMinutes",
	"requiresAppointment",
	"requiresVeterinarian",
	"isTaxable",
	"status",
] as const;

function parseStrictNonNegativeInt(raw: string): number | null {
	const trimmed = raw.trim();
	if (!/^\d+$/.test(trimmed)) return null;
	const parsed = Number(trimmed);
	return Number.isSafeInteger(parsed) ? parsed : null;
}

const serviceEditFormSchema: z.ZodType<ServiceEditFormValues> = z
	.object({
		serviceName: z.string(),
		serviceCategoryId: z.string(),
		description: z.string(),
		defaultDurationMinutes: z.string(),
		preBufferMinutes: z.string(),
		postBufferMinutes: z.string(),
		requiresAppointment: z.boolean(),
		requiresVeterinarian: z.boolean(),
		isTaxable: z.boolean(),
		status: z.enum(["DRAFT", "ACTIVE", "SUSPENDED", "DISCONTINUED"]),
	})
	.superRefine((data, ctx) => {
		const trimmedName = data.serviceName.trim();
		if (trimmedName.length === 0) {
			ctx.addIssue({
				code: "custom",
				message: "กรุณากรอกชื่อรายการบริการ",
				path: ["serviceName"],
			});
		} else if (trimmedName.length > SERVICE_NAME_MAX_LENGTH) {
			ctx.addIssue({
				code: "custom",
				message: `ชื่อรายการบริการต้องไม่เกิน ${SERVICE_NAME_MAX_LENGTH} ตัวอักษร`,
				path: ["serviceName"],
			});
		}

		const categoryId = parseStrictNonNegativeInt(data.serviceCategoryId);
		if (categoryId === null || categoryId <= 0) {
			ctx.addIssue({
				code: "custom",
				message: "กรุณาเลือกหมวดหมู่บริการ",
				path: ["serviceCategoryId"],
			});
		}

		if (data.description.trim().length > SERVICE_DESCRIPTION_MAX_LENGTH) {
			ctx.addIssue({
				code: "custom",
				message: `คำอธิบายบริการต้องไม่เกิน ${SERVICE_DESCRIPTION_MAX_LENGTH} ตัวอักษร`,
				path: ["description"],
			});
		}

		const duration = parseStrictNonNegativeInt(data.defaultDurationMinutes);
		if (
			duration === null ||
			duration < SERVICE_DURATION_MIN_MINUTES ||
			duration > SERVICE_DURATION_MAX_MINUTES
		) {
			ctx.addIssue({
				code: "custom",
				message: `ระยะเวลาบริการต้องอยู่ระหว่าง ${SERVICE_DURATION_MIN_MINUTES} ถึง ${SERVICE_DURATION_MAX_MINUTES} นาที`,
				path: ["defaultDurationMinutes"],
			});
		}

		const preBuffer = parseStrictNonNegativeInt(data.preBufferMinutes);
		if (preBuffer === null || preBuffer > SERVICE_BUFFER_MAX_MINUTES) {
			ctx.addIssue({
				code: "custom",
				message: `เวลาเตรียมก่อนเริ่มต้องอยู่ระหว่าง 0 ถึง ${SERVICE_BUFFER_MAX_MINUTES} นาที`,
				path: ["preBufferMinutes"],
			});
		}

		const postBuffer = parseStrictNonNegativeInt(data.postBufferMinutes);
		if (postBuffer === null || postBuffer > SERVICE_BUFFER_MAX_MINUTES) {
			ctx.addIssue({
				code: "custom",
				message: `เวลาทำความสะอาดหลังจบต้องอยู่ระหว่าง 0 ถึง ${SERVICE_BUFFER_MAX_MINUTES} นาที`,
				path: ["postBufferMinutes"],
			});
		}
	});

function buildServiceEditBaseline(
	service: ServiceCatalogItemDto | null,
): ServiceEditFormValues {
	if (!service) {
		return {
			serviceName: "",
			serviceCategoryId: "",
			description: "",
			defaultDurationMinutes: "30",
			preBufferMinutes: "0",
			postBufferMinutes: "0",
			requiresAppointment: true,
			requiresVeterinarian: true,
			isTaxable: false,
			status: "ACTIVE",
		};
	}

	return {
		serviceName: service.serviceName,
		serviceCategoryId: String(service.serviceCategoryId),
		description: service.description ?? "",
		defaultDurationMinutes: String(service.defaultDurationMinutes),
		preBufferMinutes: String(service.preBufferMinutes),
		postBufferMinutes: String(service.postBufferMinutes),
		requiresAppointment: service.requiresAppointment,
		requiresVeterinarian: service.requiresVeterinarian,
		isTaxable: service.isTaxable,
		status: service.status,
	};
}

interface ClinicServicesServiceEditFormContextValue {
	formId: string;
	service: ServiceCatalogItemDto | null;
	values: ServiceEditFormValues;
	errors: Partial<Record<(typeof SERVICE_EDIT_FIELD_KEYS)[number], string>>;
	categoryOptions: readonly { value: string; label: string }[];
	statusOptions: readonly { value: ServiceCatalogStatusDto; label: string }[];
	activeStatusDescription: string;
	durationPresets: typeof DURATION_PRESET_MINUTES;
	totalDurationPreview: number;
	vatStatusHint: string;
	isCategoryMoved: boolean;
	isAdvancedOpen: boolean;
	setIsAdvancedOpen: (open: boolean) => void;
	submitErrorMessage: string | null;
	isFormDisabled: boolean;
	handleServiceNameChange: (event: ChangeEvent<HTMLInputElement>) => void;
	handleCategoryChange: (value: string | null) => void;
	handleDescriptionChange: (event: ChangeEvent<HTMLTextAreaElement>) => void;
	handleDurationPresetSelect: (minutes: number) => void;
	handleDurationChange: (event: ChangeEvent<HTMLInputElement>) => void;
	handlePreBufferChange: (event: ChangeEvent<HTMLInputElement>) => void;
	handlePostBufferChange: (event: ChangeEvent<HTMLInputElement>) => void;
	handleRequiresAppointmentChange: (checked: boolean) => void;
	handleRequiresVeterinarianChange: (checked: boolean) => void;
	handleIsTaxableChange: (checked: boolean) => void;
	handleStatusChange: (value: string | null) => void;
	handleSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

const ClinicServicesServiceEditFormContext =
	createContext<ClinicServicesServiceEditFormContextValue | null>(null);

export function ClinicServicesServiceEditFormProvider({
	children,
}: {
	children: ReactNode;
}) {
	const {
		currentView,
		categories,
		catalogs,
		serviceEditResetNonce,
		isDetailFormEditing,
		setIsDetailFormDirty,
		setIsDetailFormPending,
		completeDetailEditSave,
	} = useClinicServicesBrowserContext();
	const { data: clinicProfile } = useQuery(getClinicProfileQuery());
	const updateCatalogMutation = useUpdateServiceCatalogMutation();

	const serviceCatalogId =
		currentView?.kind === "service-detail"
			? currentView.serviceCatalogId
			: null;

	const service = useMemo(
		() =>
			serviceCatalogId !== null
				? (catalogs.find((srv) => srv.serviceCatalogId === serviceCatalogId) ??
					null)
				: null,
		[catalogs, serviceCatalogId],
	);

	const baseline = useMemo(() => buildServiceEditBaseline(service), [service]);
	const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);
	const [submitErrorMessage, setSubmitErrorMessage] = useState<string | null>(
		null,
	);

	const validateOnSubmit = useMemo(
		() => createStepFormSubmitValidator(serviceEditFormSchema),
		[],
	);

	const syncedSignatureRef = useRef<string>(
		service ? JSON.stringify(service) : "none",
	);

	const form = useAppForm<
		ServiceEditFormValues,
		undefined,
		undefined,
		undefined,
		undefined,
		undefined,
		FormValidateFn<ServiceEditFormValues>,
		undefined,
		undefined,
		undefined,
		undefined,
		never
	>({
		defaultValues: baseline,
		validators: {
			onSubmit: validateOnSubmit,
		},
		onSubmitInvalid: ({ formApi }) => {
			const failedKeys = formApi.getAllErrors().fields;
			if (
				"preBufferMinutes" in failedKeys ||
				"postBufferMinutes" in failedKeys
			) {
				setIsAdvancedOpen(true);
			}
		},
		onSubmit: async ({ value }) => {
			if (!service) return;

			const parsed = updateServiceCatalogInputSchema.safeParse({
				serviceCatalogId: service.serviceCatalogId,
				serviceName: value.serviceName,
				serviceCategoryId: Number(value.serviceCategoryId),
				description: value.description.trim() || null,
				defaultDurationMinutes: Number(value.defaultDurationMinutes),
				preBufferMinutes: Number(value.preBufferMinutes),
				postBufferMinutes: Number(value.postBufferMinutes),
				requiresAppointment: value.requiresAppointment,
				requiresVeterinarian: value.requiresVeterinarian,
				isTaxable: value.isTaxable,
				status: value.status,
			});

			if (!parsed.success) {
				setSubmitErrorMessage(
					parsed.error.issues[0]?.message ?? "ข้อมูลบริการไม่ถูกต้อง",
				);
				return;
			}

			setSubmitErrorMessage(null);
			try {
				await updateCatalogMutation.mutateAsync(parsed.data);
				const updatedCategory = categories.find(
					(cat) => cat.serviceCategoryId === parsed.data.serviceCategoryId,
				);
				const updatedService: ServiceCatalogItemDto = {
					...service,
					...parsed.data,
					categoryCode: updatedCategory?.categoryCode ?? service.categoryCode,
				};
				syncedSignatureRef.current = JSON.stringify(updatedService);
				form.reset(buildServiceEditBaseline(updatedService));
				completeDetailEditSave();
			} catch (error) {
				setSubmitErrorMessage(
					error instanceof Error ? error.message : "ไม่สามารถบันทึกการแก้ไขบริการได้",
				);
			}
		},
	});

	const values = useFormValues(form, SERVICE_EDIT_FIELD_KEYS);
	const errors = useFormErrors(form, SERVICE_EDIT_FIELD_KEYS);
	const isFormSubmitting = useStore(form.store, (state) => state.isSubmitting);
	const isPending = updateCatalogMutation.isPending || isFormSubmitting;
	const isFormDisabled = !isDetailFormEditing || isPending;

	const serviceSignature = service ? JSON.stringify(service) : "none";
	useEffect(() => {
		if (syncedSignatureRef.current === serviceSignature) return;
		syncedSignatureRef.current = serviceSignature;
		form.reset(buildServiceEditBaseline(service));
		setSubmitErrorMessage(null);
	}, [form, service, serviceSignature]);

	const lastResetNonceRef = useRef(serviceEditResetNonce);
	useEffect(() => {
		if (lastResetNonceRef.current === serviceEditResetNonce) return;
		lastResetNonceRef.current = serviceEditResetNonce;
		form.reset(baseline);
		setSubmitErrorMessage(null);
	}, [baseline, form, serviceEditResetNonce]);

	const isDirty = useMemo(
		() =>
			values.serviceName !== baseline.serviceName ||
			values.serviceCategoryId !== baseline.serviceCategoryId ||
			values.description !== baseline.description ||
			values.defaultDurationMinutes !== baseline.defaultDurationMinutes ||
			values.preBufferMinutes !== baseline.preBufferMinutes ||
			values.postBufferMinutes !== baseline.postBufferMinutes ||
			values.requiresAppointment !== baseline.requiresAppointment ||
			values.requiresVeterinarian !== baseline.requiresVeterinarian ||
			values.isTaxable !== baseline.isTaxable ||
			values.status !== baseline.status,
		[baseline, values],
	);

	useEffect(() => {
		setIsDetailFormDirty(isDirty);
	}, [isDirty, setIsDetailFormDirty]);

	useEffect(() => {
		setIsDetailFormPending(isPending);
	}, [isPending, setIsDetailFormPending]);

	useEffect(
		() => () => {
			setIsDetailFormDirty(false);
			setIsDetailFormPending(false);
		},
		[setIsDetailFormDirty, setIsDetailFormPending],
	);

	const clearFieldSubmitError = useCallback(
		(field: (typeof SERVICE_EDIT_FIELD_KEYS)[number]) => {
			const meta = form.getFieldMeta(field);
			if (!meta?.errorMap?.onSubmit) return;
			form.setFieldMeta(field, (prev) => ({
				...prev,
				errorMap: { ...prev.errorMap, onSubmit: undefined },
			}));
		},
		[form],
	);

	const categoryOptions = useMemo(() => {
		const categoriesById = new Map(
			categories.map((cat) => [cat.serviceCategoryId, cat]),
		);
		return [...categories]
			.sort((a, b) => {
				if (a.displayOrder !== b.displayOrder) {
					return a.displayOrder - b.displayOrder;
				}
				return a.serviceCategoryId - b.serviceCategoryId;
			})
			.map((cat) => {
				const parent =
					cat.parentCategoryId !== null
						? categoriesById.get(cat.parentCategoryId)
						: undefined;
				return {
					value: String(cat.serviceCategoryId),
					label: parent
						? `${parent.categoryName} → ${cat.categoryName}`
						: cat.categoryName,
				};
			});
	}, [categories]);

	const statusOptions = useMemo(
		() =>
			SERVICE_CATALOG_STATUS_OPTIONS.map((opt) => ({
				value: opt.value,
				label: opt.label,
			})),
		[],
	);

	const activeStatusDescription = useMemo(
		() =>
			SERVICE_CATALOG_STATUS_OPTIONS.find((opt) => opt.value === values.status)
				?.description ?? "",
		[values.status],
	);

	const isCategoryMoved = useMemo(
		() =>
			service !== null &&
			values.serviceCategoryId !== String(service.serviceCategoryId),
		[service, values.serviceCategoryId],
	);

	const totalDurationPreview = useMemo(() => {
		const base = Number(values.defaultDurationMinutes || "0");
		const pre = Number(values.preBufferMinutes || "0");
		const post = Number(values.postBufferMinutes || "0");
		return base + pre + post;
	}, [
		values.defaultDurationMinutes,
		values.postBufferMinutes,
		values.preBufferMinutes,
	]);

	const vatStatusHint = useMemo(() => {
		if (!clinicProfile) {
			return "ไม่สามารถโหลดข้อมูลการตั้งค่า VAT จากโปรไฟล์คลินิกได้ชั่วคราว (สามารถระบุสิทธิ์ภาษีล่วงหน้าได้)";
		}
		if (!clinicProfile.isVatRegistered) {
			return "คลินิกไม่ได้จดทะเบียน VAT ในหน้าโปรไฟล์ (สามารถกำหนดสิทธิ์ภาษีล่วงหน้าได้)";
		}
		return `คิด VAT ${clinicProfile.defaultVatRate.toFixed(2)}% ตามค่าเริ่มต้นในโปรไฟล์คลินิก`;
	}, [clinicProfile]);

	const handleServiceNameChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			form.setFieldValue("serviceName", event.target.value);
			clearFieldSubmitError("serviceName");
			setSubmitErrorMessage(null);
		},
		[clearFieldSubmitError, form],
	);

	const handleCategoryChange = useCallback(
		(value: string | null) => {
			if (!value) return;
			form.setFieldValue("serviceCategoryId", value);
			clearFieldSubmitError("serviceCategoryId");
			setSubmitErrorMessage(null);
		},
		[clearFieldSubmitError, form],
	);

	const handleDescriptionChange = useCallback(
		(event: ChangeEvent<HTMLTextAreaElement>) => {
			form.setFieldValue("description", event.target.value);
			clearFieldSubmitError("description");
			setSubmitErrorMessage(null);
		},
		[clearFieldSubmitError, form],
	);

	const handleDurationPresetSelect = useCallback(
		(minutes: number) => {
			form.setFieldValue("defaultDurationMinutes", String(minutes));
			clearFieldSubmitError("defaultDurationMinutes");
			setSubmitErrorMessage(null);
		},
		[clearFieldSubmitError, form],
	);

	const handleDurationChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			form.setFieldValue(
				"defaultDurationMinutes",
				sanitizeIntegerInput(event.target.value).slice(0, 3),
			);
			clearFieldSubmitError("defaultDurationMinutes");
			setSubmitErrorMessage(null);
		},
		[clearFieldSubmitError, form],
	);

	const handlePreBufferChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			form.setFieldValue(
				"preBufferMinutes",
				sanitizeIntegerInput(event.target.value).slice(0, 3),
			);
			clearFieldSubmitError("preBufferMinutes");
			setSubmitErrorMessage(null);
		},
		[clearFieldSubmitError, form],
	);

	const handlePostBufferChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			form.setFieldValue(
				"postBufferMinutes",
				sanitizeIntegerInput(event.target.value).slice(0, 3),
			);
			clearFieldSubmitError("postBufferMinutes");
			setSubmitErrorMessage(null);
		},
		[clearFieldSubmitError, form],
	);

	const handleRequiresAppointmentChange = useCallback(
		(checked: boolean) => {
			form.setFieldValue("requiresAppointment", checked);
			setSubmitErrorMessage(null);
		},
		[form],
	);

	const handleRequiresVeterinarianChange = useCallback(
		(checked: boolean) => {
			form.setFieldValue("requiresVeterinarian", checked);
			setSubmitErrorMessage(null);
		},
		[form],
	);

	const handleIsTaxableChange = useCallback(
		(checked: boolean) => {
			form.setFieldValue("isTaxable", checked);
			setSubmitErrorMessage(null);
		},
		[form],
	);

	const handleStatusChange = useCallback(
		(value: string | null) => {
			if (
				value === "DRAFT" ||
				value === "ACTIVE" ||
				value === "SUSPENDED" ||
				value === "DISCONTINUED"
			) {
				form.setFieldValue("status", value);
				clearFieldSubmitError("status");
				setSubmitErrorMessage(null);
			}
		},
		[clearFieldSubmitError, form],
	);

	const handleSubmit = useCallback(
		(event: FormEvent<HTMLFormElement>) => {
			event.preventDefault();
			event.stopPropagation();
			void form.handleSubmit();
		},
		[form],
	);

	const value = useMemo<ClinicServicesServiceEditFormContextValue>(
		() => ({
			formId: CLINIC_SERVICE_EDIT_FORM_ID,
			service,
			values,
			errors,
			categoryOptions,
			statusOptions,
			activeStatusDescription,
			durationPresets: DURATION_PRESET_MINUTES,
			totalDurationPreview,
			vatStatusHint,
			isCategoryMoved,
			isAdvancedOpen,
			setIsAdvancedOpen,
			submitErrorMessage,
			isFormDisabled,
			handleServiceNameChange,
			handleCategoryChange,
			handleDescriptionChange,
			handleDurationPresetSelect,
			handleDurationChange,
			handlePreBufferChange,
			handlePostBufferChange,
			handleRequiresAppointmentChange,
			handleRequiresVeterinarianChange,
			handleIsTaxableChange,
			handleStatusChange,
			handleSubmit,
		}),
		[
			service,
			values,
			errors,
			categoryOptions,
			statusOptions,
			activeStatusDescription,
			totalDurationPreview,
			vatStatusHint,
			isCategoryMoved,
			isAdvancedOpen,
			submitErrorMessage,
			isFormDisabled,
			handleServiceNameChange,
			handleCategoryChange,
			handleDescriptionChange,
			handleDurationPresetSelect,
			handleDurationChange,
			handlePreBufferChange,
			handlePostBufferChange,
			handleRequiresAppointmentChange,
			handleRequiresVeterinarianChange,
			handleIsTaxableChange,
			handleStatusChange,
			handleSubmit,
		],
	);

	return (
		<ClinicServicesServiceEditFormContext.Provider value={value}>
			{children}
		</ClinicServicesServiceEditFormContext.Provider>
	);
}

export function useClinicServicesServiceEditFormContext(): ClinicServicesServiceEditFormContextValue {
	const context = useContext(ClinicServicesServiceEditFormContext);
	if (!context) {
		throw new Error(
			"useClinicServicesServiceEditFormContext must be used inside ClinicServicesServiceEditFormProvider",
		);
	}
	return context;
}
