import type { ReactNode } from "react";
import { useCallback, useMemo } from "react";
import { formatThaiShortDate } from "#/client/shared/helpers/formatters";
import type { ChartConfig } from "#/client/shared/shadcn/components/ui/chart";

export interface PetWeightHistoryPoint {
	date: string;
	weight: number;
}

export interface WeightAxisScale {
	domain: [number, number];
	ticks: number[];
	decimals: number;
}

const MOCK_WEIGHT_HISTORY: readonly PetWeightHistoryPoint[] = [
	{ date: "2026-09-21T08:50:00+07:00", weight: 28.8 },
	{ date: "2026-10-05T16:40:00+07:00", weight: 28.2 },
	{ date: "2026-10-19T11:00:00+07:00", weight: 27.6 },
	{ date: "2026-11-02T14:20:00+07:00", weight: 29.2 },
	{ date: "2026-11-16T09:15:00+07:00", weight: 28.7 },
	{ date: "2026-11-30T10:30:00+07:00", weight: 29.4 },
];

const WEIGHT_CHART_CONFIG = {
	weight: {
		label: "น้ำหนัก (กก.)",
		theme: {
			light: "var(--chart-4)",
			dark: "var(--chart-2)",
		},
	},
} satisfies ChartConfig;

const THAI_AXIS_DATE_FORMATTER = new Intl.DateTimeFormat("th-TH", {
	day: "numeric",
	month: "short",
});

function parseChartDate(value: string): Date | null {
	const trimmed = value.trim();
	if (!trimmed) return null;

	const slashMatch = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(trimmed);
	if (slashMatch) {
		const day = Number(slashMatch[1]);
		const month = Number(slashMatch[2]);
		const rawYear = Number(slashMatch[3]);
		const year = rawYear >= 2400 ? rawYear - 543 : rawYear;
		const parsed = new Date(year, month - 1, day);
		if (
			parsed.getFullYear() === year &&
			parsed.getMonth() === month - 1 &&
			parsed.getDate() === day
		) {
			return parsed;
		}
		return null;
	}

	const isoDateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
	if (isoDateMatch) {
		const year = Number(isoDateMatch[1]);
		const month = Number(isoDateMatch[2]);
		const day = Number(isoDateMatch[3]);
		const parsed = new Date(year, month - 1, day);
		if (
			parsed.getFullYear() === year &&
			parsed.getMonth() === month - 1 &&
			parsed.getDate() === day
		) {
			return parsed;
		}
		return null;
	}

	const parsed = new Date(trimmed);
	return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function formatWeightChartAxisDate(value: string): string {
	const parsed = parseChartDate(value);
	return parsed ? THAI_AXIS_DATE_FORMATTER.format(parsed) : value;
}

export function formatWeightChartTooltipDate(value: string): string {
	const parsed = parseChartDate(value);
	return parsed ? formatThaiShortDate(parsed, value) : value;
}

function getStepDecimals(step: number): number {
	if (Number.isInteger(step)) return 0;
	const text = step.toString();
	const dotIndex = text.indexOf(".");
	return dotIndex === -1 ? 0 : Math.min(2, text.length - dotIndex - 1);
}

function snapNiceStep(roughStep: number): number {
	const safeRough = Math.max(roughStep, 0.01);
	const magnitude = 10 ** Math.floor(Math.log10(safeRough));
	const normalized = safeRough / magnitude;

	let niceFactor = 10;
	if (normalized <= 1) niceFactor = 1;
	else if (normalized <= 2) niceFactor = 2;
	else if (normalized <= 2.5) niceFactor = 2.5;
	else if (normalized <= 5) niceFactor = 5;

	return Number((niceFactor * magnitude).toFixed(4));
}

export function computeWeightAxisScale(
	weights: readonly number[],
): WeightAxisScale {
	const validWeights = weights.filter((w) => Number.isFinite(w) && w >= 0);

	if (validWeights.length === 0) {
		return {
			domain: [0, 10],
			ticks: [0, 2.5, 5, 7.5, 10],
			decimals: 1,
		};
	}

	const min = Math.min(...validWeights);
	const max = Math.max(...validWeights);
	const span = max - min;

	let targetMin: number;
	let targetMax: number;

	if (span === 0) {
		const pad = max === 0 ? 1 : Math.min(Math.max(max * 0.05, 0.2), 1.5);
		targetMin = Math.max(0, min - pad);
		targetMax = max + pad;
	} else {
		const minPad = max > 0 ? Math.min(0.3, max * 0.02) : 0.05;
		const pad = Math.max(span * 0.25, minPad);
		targetMin = Math.max(0, min - pad);
		targetMax = max + pad;
	}

	const step = snapNiceStep((targetMax - targetMin) / 4);
	const decimals = getStepDecimals(step);

	const lower = Number(
		Math.max(0, Math.floor(targetMin / step) * step).toFixed(decimals),
	);
	let upper = Number((Math.ceil(targetMax / step) * step).toFixed(decimals));
	if (upper <= lower) {
		upper = Number((lower + step).toFixed(decimals));
	}

	const tickCount = Math.max(1, Math.round((upper - lower) / step));
	const ticks = Array.from({ length: tickCount + 1 }, (_, index) =>
		Number((lower + index * step).toFixed(decimals)),
	);

	return {
		domain: [lower, upper],
		ticks,
		decimals,
	};
}

export function usePetWeightHistory() {
	const chartData = useMemo(() => [...MOCK_WEIGHT_HISTORY], []);

	const axisScale = useMemo(
		() => computeWeightAxisScale(chartData.map((point) => point.weight)),
		[chartData],
	);

	const latestWeightLabel = useMemo(() => {
		const latestPoint = chartData.at(-1);
		if (!latestPoint) return null;
		return `${latestPoint.weight.toLocaleString("th-TH", {
			minimumFractionDigits: 1,
			maximumFractionDigits: 2,
		})} กก.`;
	}, [chartData]);

	const formatAxisDate = useCallback(
		(value: string) => formatWeightChartAxisDate(value),
		[],
	);

	const formatTooltipDate = useCallback((value: ReactNode) => {
		if (typeof value === "string") {
			return formatWeightChartTooltipDate(value);
		}
		return value;
	}, []);

	const formatAxisWeight = useCallback(
		(value: number) => `${value.toFixed(axisScale.decimals)} กก.`,
		[axisScale.decimals],
	);

	return {
		chartData,
		chartConfig: WEIGHT_CHART_CONFIG,
		yAxisDomain: axisScale.domain,
		yAxisTicks: axisScale.ticks,
		latestWeightLabel,
		formatAxisDate,
		formatTooltipDate,
		formatAxisWeight,
	};
}
