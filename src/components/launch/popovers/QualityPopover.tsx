import type { ReactElement } from "react";
import styles from "../LaunchWindow.module.css";
import {
	RECORDING_QUALITY_PRESETS,
	type RecordingQualityPreset,
} from "../recordingQuality";
import { DropdownItem } from "./PopoverScaffold";
import { HudPopover } from "./PopoverScaffold";
import { useLaunchPopoverCoordinator } from "./LaunchPopoverCoordinator";

const POPOVER_ID = "quality";

export function QualityPopover({
	trigger,
	quality,
	onSelectQuality,
}: {
	trigger: ReactElement;
	quality: RecordingQualityPreset;
	onSelectQuality: (quality: RecordingQualityPreset) => void;
}) {
	const { isOpen, requestOpen, requestClose } = useLaunchPopoverCoordinator();
	const open = isOpen(POPOVER_ID);

	return (
		<HudPopover
			open={open}
			onOpenChange={(nextOpen) => {
				if (!nextOpen) {
					requestClose(POPOVER_ID);
					return;
				}
				requestOpen(POPOVER_ID);
			}}
			trigger={trigger}
			align="center"
		>
			<div className={styles.ddLabel}>Recording Quality</div>
			{RECORDING_QUALITY_PRESETS.map((preset) => (
				<DropdownItem
					key={preset.id}
					icon={<span style={{ fontSize: 13 }}>{preset.emoji}</span>}
					selected={quality === preset.id}
					onClick={() => {
						onSelectQuality(preset.id);
						requestClose(POPOVER_ID);
					}}
					trailing={
						<span
							style={{
								fontSize: 10,
								opacity: 0.55,
								marginLeft: "auto",
								whiteSpace: "nowrap",
								paddingLeft: 8,
							}}
						>
							{preset.fileSizePerMin}
						</span>
					}
				>
					{`${preset.label}  ${preset.width >= 3840 ? "4K" : "1080p"} @ ${preset.fps}fps`}
				</DropdownItem>
			))}
		</HudPopover>
	);
}
