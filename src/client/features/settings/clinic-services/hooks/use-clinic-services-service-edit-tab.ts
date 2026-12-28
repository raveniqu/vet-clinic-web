import { useQuery } from "@tanstack/react-query";
import type { ChangeEvent, FormEvent } from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useUpdateServiceCatalogMutation } from "#/client/caches/core/mutates/update-service-catalog.mutate";
import { getClinicProfileQuery } from "#/client/caches/core/queries/get-clinic-profile.query";
import type { ServiceCatalogStatusDto } from "#/shared/schemas/core/core-enums.schema";
import { updateServiceCatalogInputSchema } from "#/shared/schemas/core/core-inputs.schema";
import type { ServiceCatalogItemDto } from "#/shared/schemas/core/core-responses.schema";
import { useClinicServicesBrowserContext } from "../contexts/clinic-services-browser.context";
import { sanitizeIntegerInput } from "../helpers/clinic-services.helper";
import {
	CLINIC_SERVICE_EDIT_FORM_ID,
	DURATION_PRESET_MINUTES,
	SERVICE_CATALOG_STATUS_OPTIONS,
} from "../models/clinic-services.model";

interface ServiceEditFormState {
	readonly serviceName: string;
	readonly serviceCategoryId: string;
	readonly description: string;
	readonly defaultDurationMinutes: string;
	readonly preBufferMinutes: string;
	readonly postBufferMinutes: string;
	readonly requiresAppointment: boolean;
	readonly requiresVeterinarian: boolean;
	readonly isTaxable: boolean;
	readonly status: ServiceCatalogStatusDto;
	readonly displayOrder: string;
}

function buildServiceEditBaseline(
	service: ServiceCatalogItemDto | null,
): ServiceEditFormState {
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
			displayOrder: "10",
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
		displayOrder: String(service.displayOrder),
	};
}

export function useClinicServicesServiceEditTab() {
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

	useEffect(() => {
		setIsDetailFormPending(updateCatalogMutation.isPending);
	}, [setIsDetailFormPending, updateCatalogMutation.isPending]);

	useEffect(
		() => () => {
			setIsDetailFormPending(false);
		},
		[setIsDetailFormPending],
	);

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
	const [formState, setFormState] = useState<ServiceEditFormState>(baseline);
	const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);
	const [errorMessage, setErrorMessage] = useState<string | null>(null);

	const syncedSignatureRef = useRef<string>("");
	const serviceSignature = service ? JSON.stringify(service) : "none";

	useEffect(() => {
		if (syncedSignatureRef.current === serviceSignature) return;
		syncedSignatureRef.current = serviceSignature;
		setFormState(buildServiceEditBaseline(service));
		setErrorMessage(null);
	}, [service, serviceSignature]);

	const categoryOptions = useMemo(() => {
		const categoriesById = new Map(
			categories.map((cat) => [cat.serviceCategoryId, cat]),
		);
		return categories
			.filter(
				(cat) =>
					cat.status === "ACTIVE" ||
					cat.serviceCategoryId === service?.serviceCategoryId,
			)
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
				const inactiveTag = cat.status !== "ACTIVE" ? " (ปิดใช้งาน)" : "";
				return {
					value: String(cat.serviceCategoryId),
					label: parent
						? `${parent.categoryName} → ${cat.categoryName}${inactiveTag}`
						: `${cat.categoryName}${inactiveTag}`,
				};
			});
	}, [categories, service?.serviceCategoryId]);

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
			SERVICE_CATALOG_STATUS_OPTIONS.find(
				(opt) => opt.value === formState.status,
			)?.description ?? "",
		[formState.status],
	);

	const isDirty = useMemo(
		() =>
			formState.serviceName !== baseline.serviceName ||
			formState.serviceCategoryId !== baseline.serviceCategoryId ||
			formState.description !== baseline.description ||
			formState.defaultDurationMinutes !== baseline.defaultDurationMinutes ||
			formState.preBufferMinutes !== baseline.preBufferMinutes ||
			formState.postBufferMinutes !== baseline.postBufferMinutes ||
			formState.requiresAppointment !== baseline.requiresAppointment ||
			formState.requiresVeterinarian !== baseline.requiresVeterinarian ||
			formState.isTaxable !== baseline.isTaxable ||
			formState.status !== baseline.status ||
			formState.displayOrder !== baseline.displayOrder,
		[baseline, formState],
	);

	useEffect(() => {
		setIsDetailFormDirty(isDirty);
	}, [isDirty, setIsDetailFormDirty]);

	useEffect(
		() => () => {
			setIsDetailFormDirty(false);
		},
		[setIsDetailFormDirty],
	);

	const isCategoryMoved = useMemo(
		() =>
			service !== null &&
			formState.serviceCategoryId !== String(service.serviceCategoryId),
		[formState.serviceCategoryId, service],
	);

	const totalDurationPreview = useMemo(() => {
		const base = Number(formState.defaultDurationMinutes || "0");
		const pre = Number(formState.preBufferMinutes || "0");
		const post = Number(formState.postBufferMinutes || "0");
		return base + pre + post;
	}, [
		formState.defaultDurationMinutes,
		formState.postBufferMinutes,
		formState.preBufferMinutes,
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
			const nextName = event.target.value;
			setFormState((prev) => ({ ...prev, serviceName: nextName }));
			setErrorMessage(null);
		},
		[],
	);

	const handleCategoryChange = useCallback((value: string | null) => {
		if (!value) return;
		setFormState((prev) => ({ ...prev, serviceCategoryId: value }));
		setErrorMessage(null);
	}, []);

	const handleDescriptionChange = useCallback(
		(event: ChangeEvent<HTMLTextAreaElement>) => {
			const nextDescription = event.target.value;
			setFormState((prev) => ({ ...prev, description: nextDescription }));
			setErrorMessage(null);
		},
		[],
	);

	const handleDurationPresetSelect = useCallback((minutes: number) => {
		setFormState((prev) => ({
			...prev,
			defaultDurationMinutes: String(minutes),
		}));
		setErrorMessage(null);
	}, []);

	const handleDurationChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			const nextVal = sanitizeIntegerInput(event.target.value).slice(0, 3);
			setFormState((prev) => ({ ...prev, defaultDurationMinutes: nextVal }));
			setErrorMessage(null);
		},
		[],
	);

	const handlePreBufferChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			const nextVal = sanitizeIntegerInput(event.target.value).slice(0, 3);
			setFormState((prev) => ({ ...prev, preBufferMinutes: nextVal }));
			setErrorMessage(null);
		},
		[],
	);

	const handlePostBufferChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			const nextVal = sanitizeIntegerInput(event.target.value).slice(0, 3);
			setFormState((prev) => ({ ...prev, postBufferMinutes: nextVal }));
			setErrorMessage(null);
		},
		[],
	);

	const handleDisplayOrderChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			const nextVal = sanitizeIntegerInput(event.target.value).slice(0, 5);
			setFormState((prev) => ({ ...prev, displayOrder: nextVal }));
			setErrorMessage(null);
		},
		[],
	);

	const handleRequiresAppointmentChange = useCallback((checked: boolean) => {
		setFormState((prev) => ({ ...prev, requiresAppointment: checked }));
	}, []);

	const handleRequiresVeterinarianChange = useCallback((checked: boolean) => {
		setFormState((prev) => ({ ...prev, requiresVeterinarian: checked }));
	}, []);

	const handleIsTaxableChange = useCallback((checked: boolean) => {
		setFormState((prev) => ({ ...prev, isTaxable: checked }));
	}, []);

	const handleStatusChange = useCallback((value: string | null) => {
		if (
			value === "DRAFT" ||
			value === "ACTIVE" ||
			value === "INACTIVE" ||
			value === "DISCONTINUED"
		) {
			setFormState((prev) => ({ ...prev, status: value }));
			setErrorMessage(null);
		}
	}, []);

	const lastResetNonceRef = useRef(serviceEditResetNonce);
	useEffect(() => {
		if (lastResetNonceRef.current === serviceEditResetNonce) return;
		lastResetNonceRef.current = serviceEditResetNonce;
		setFormState(baseline);
		setErrorMessage(null);
	}, [baseline, serviceEditResetNonce]);

	const handleResetChanges = useCallback(() => {
		setFormState(baseline);
		setErrorMessage(null);
	}, [baseline]);

	const handleSubmit = useCallback(
		async (event: FormEvent<HTMLFormElement>) => {
			event.preventDefault();
			event.stopPropagation();
			if (!service) return;

			if (
				formState.defaultDurationMinutes.trim().length === 0 ||
				formState.preBufferMinutes.trim().length === 0 ||
				formState.postBufferMinutes.trim().length === 0 ||
				formState.displayOrder.trim().length === 0
			) {
				setErrorMessage("กรุณาระบุระยะเวลา เวลาเผื่อ และลำดับแสดงผลให้ครบถ้วน");
				return;
			}

			const parsed = updateServiceCatalogInputSchema.safeParse({
				serviceCatalogId: service.serviceCatalogId,
				serviceName: formState.serviceName,
				serviceCategoryId: Number(formState.serviceCategoryId),
				description: formState.description.trim() || null,
				defaultDurationMinutes: Number(formState.defaultDurationMinutes),
				preBufferMinutes: Number(formState.preBufferMinutes),
				postBufferMinutes: Number(formState.postBufferMinutes),
				requiresAppointment: formState.requiresAppointment,
				requiresVeterinarian: formState.requiresVeterinarian,
				isTaxable: formState.isTaxable,
				status: formState.status,
				displayOrder: Number(formState.displayOrder),
			});

			if (!parsed.success) {
				setErrorMessage(parsed.error.issues[0]?.message ?? "ข้อมูลบริการไม่ถูกต้อง");
				return;
			}

			setErrorMessage(null);
			try {
				const updatedService = await updateCatalogMutation.mutateAsync(
					parsed.data,
				);
				syncedSignatureRef.current = JSON.stringify(updatedService);
				setFormState(buildServiceEditBaseline(updatedService));
				completeDetailEditSave();
			} catch (error) {
				setErrorMessage(
					error instanceof Error ? error.message : "ไม่สามารถบันทึกการแก้ไขบริการได้",
				);
			}
		},
		[completeDetailEditSave, formState, service, updateCatalogMutation],
	);

	return {
		formId: CLINIC_SERVICE_EDIT_FORM_ID,
		service,
		formState,
		categoryOptions,
		statusOptions,
		activeStatusDescription,
		durationPresets: DURATION_PRESET_MINUTES,
		totalDurationPreview,
		vatStatusHint,
		isCategoryMoved,
		isAdvancedOpen,
		setIsAdvancedOpen,
		errorMessage,
		isDirty,
		isPending: updateCatalogMutation.isPending,
		isFormDisabled: !isDetailFormEditing || updateCatalogMutation.isPending,
		handleServiceNameChange,
		handleCategoryChange,
		handleDescriptionChange,
		handleDurationPresetSelect,
		handleDurationChange,
		handlePreBufferChange,
		handlePostBufferChange,
		handleDisplayOrderChange,
		handleRequiresAppointmentChange,
		handleRequiresVeterinarianChange,
		handleIsTaxableChange,
		handleStatusChange,
		handleResetChanges,
		handleSubmit,
	};
}
