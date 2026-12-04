import { VexwingLogoAnimated } from "@/components/vexwing-logo-animated";
import { cn } from "@/lib/utils";

type VexwingThinkingIndicatorProps = {
	size?: number | string;
	className?: string;
};

export function VexwingThinkingIndicator({
	size = 14,
	className,
}: VexwingThinkingIndicatorProps) {
	return (
		<span
			aria-hidden="true"
			data-slot="vexwing-thinking-indicator"
			className={cn(
				"inline-flex shrink-0 items-center justify-center",
				className,
			)}
			style={{ width: size, height: size }}
		>
			<VexwingLogoAnimated size={size} className="shrink-0 opacity-80" />
		</span>
	);
}
