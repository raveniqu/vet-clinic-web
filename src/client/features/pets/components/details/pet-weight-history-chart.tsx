import { TrendingUpDown } from "lucide-react";
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";
import { usePetWeightHistory } from "#/client/features/pets/hooks/use-pet-weight-history";
import {
	AppCard,
	AppCardAction,
	AppCardContent,
	AppCardHeader,
	AppCardTitle,
} from "#/client/shared/components/app-card";
import {
	ChartContainer,
	ChartTooltip,
	ChartTooltipContent,
} from "#/client/shared/shadcn/components/ui/chart";
import {
	Empty,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "#/client/shared/shadcn/components/ui/empty";
import { Skeleton } from "#/client/shared/shadcn/components/ui/skeleton";

export function PetWeightHistoryChart() {
	const {
		isLoadingWeights,
		chartData,
		chartConfig,
		yAxisDomain,
		yAxisTicks,
		latestWeightLabel,
		formatAxisDate,
		formatTooltipDate,
		formatAxisWeight,
	} = usePetWeightHistory();

	return (
		<AppCard className="col-span-full lg:col-span-7">
			<AppCardHeader className="flex items-center">
				<AppCardTitle>
					<TrendingUpDown className="size-4 text-primary" aria-hidden="true" />
					<span>แนวโน้มน้ำหนักตัว</span>
				</AppCardTitle>
				{latestWeightLabel ? (
					<AppCardAction>
						<span className="font-semibold text-primary">
							ล่าสุด: {latestWeightLabel}
						</span>
					</AppCardAction>
				) : null}
			</AppCardHeader>
			<AppCardContent>
				{isLoadingWeights ? (
					<Skeleton className="h-64 w-full rounded-2xl sm:h-72" />
				) : chartData.length === 0 ? (
					<Empty className="py-10">
						<EmptyHeader>
							<EmptyMedia variant="icon">
								<TrendingUpDown aria-hidden="true" />
							</EmptyMedia>
							<EmptyTitle>ยังไม่มีประวัติน้ำหนัก</EmptyTitle>
							<EmptyDescription className="leading-relaxed">
								บันทึกน้ำหนักครั้งแรกเพื่อดูกราฟแนวโน้มน้ำหนักตัว
							</EmptyDescription>
						</EmptyHeader>
					</Empty>
				) : (
					<ChartContainer
						config={chartConfig}
						className="aspect-auto h-64 w-full sm:h-72"
					>
						<LineChart
							accessibilityLayer
							data={chartData}
							margin={{
								top: 12,
								right: 16,
								left: 4,
								bottom: 4,
							}}
						>
							<CartesianGrid vertical={false} strokeDasharray="3 3" />
							<XAxis
								dataKey="date"
								tickLine={false}
								axisLine={false}
								tickMargin={10}
								minTickGap={24}
								padding={{ left: 12, right: 12 }}
								tickFormatter={formatAxisDate}
							/>
							<YAxis
								domain={yAxisDomain}
								ticks={yAxisTicks}
								tickLine={false}
								axisLine={false}
								tickMargin={8}
								width="auto"
								tickFormatter={formatAxisWeight}
							/>
							<ChartTooltip
								cursor={{ strokeDasharray: "4 4" }}
								content={
									<ChartTooltipContent
										indicator="dot"
										labelFormatter={formatTooltipDate}
									/>
								}
							/>
							<Line
								dataKey="weight"
								type="monotone"
								stroke="var(--color-weight)"
								strokeWidth={2.5}
								dot={{
									r: 4,
									fill: "var(--background)",
									stroke: "var(--color-weight)",
									strokeWidth: 2,
								}}
								activeDot={{
									r: 6,
									fill: "var(--color-weight)",
									stroke: "var(--background)",
									strokeWidth: 2,
								}}
							/>
						</LineChart>
					</ChartContainer>
				)}
			</AppCardContent>
		</AppCard>
	);
}
