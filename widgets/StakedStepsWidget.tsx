import { Gauge, HStack, ProgressView, Text, VStack } from "@expo/ui/swift-ui";
import {
  font,
  foregroundStyle,
  frame,
  gaugeStyle,
  padding,
} from "@expo/ui/swift-ui/modifiers";
import {
  createWidget,
  type WidgetEnvironment,
} from "expo-widgets";

export type StakedStepsWidgetProps = {
  challengeName: string;
  todaySteps: number;
  todayStepsLabel: string;
  targetSteps: number;
  targetStepsLabel: string;
  progress: number;
  yourRank: number;
  totalRacers: number;
  refreshedAt: number;
  rival1Name: string;
  rival1Steps: number;
  rival1Rank: number;
  rival2Name: string;
  rival2Steps: number;
  rival2Rank: number;
  rival3Name: string;
  rival3Steps: number;
  rival3Rank: number;
  youInRival1: boolean;
  youInRival2: boolean;
  youInRival3: boolean;
};

function formatSteps(n: number): string {
  if (n >= 10_000) return `${(n / 1000).toFixed(1)}k`;
  return String(n);
}

function rivalLine(
  name: string,
  steps: number,
  rank: number,
  isYou: boolean,
): string {
  if (!name) return "";
  const who = isYou ? "You" : name;
  return `#${rank} ${who} · ${formatSteps(steps)}`;
}

const StakedStepsWidgetLayout = (
  props: StakedStepsWidgetProps,
  environment: WidgetEnvironment,
) => {
  "widget";

  const accent = "#4ADE80";
  const muted = "#8B8B94";
  const text = "#FAFAFA";
  const pct = Math.round(Math.min(1, Math.max(0, props.progress)) * 100);

  if (environment.widgetFamily === "accessoryCircular") {
    const max = Math.max(props.targetSteps, props.todaySteps, 1);
    return (
      <Gauge
        value={props.todaySteps}
        min={0}
        max={max}
        modifiers={[gaugeStyle("circular"), frame({ width: 44, height: 44 })]}
      />
    );
  }

  if (environment.widgetFamily === "accessoryRectangular") {
    return (
      <VStack modifiers={[padding({ all: 2 })]}>
        <Text
          modifiers={[
            font({ weight: "bold", size: 13 }),
            foregroundStyle(text),
          ]}
        >
          {props.todayStepsLabel} steps
        </Text>
        <Text modifiers={[font({ size: 11 }), foregroundStyle(muted)]}>
          {props.challengeName} · #{props.yourRank}
        </Text>
      </VStack>
    );
  }

  if (environment.widgetFamily === "systemSmall") {
    return (
      <VStack modifiers={[padding({ all: 12 })]}>
        <Text
          modifiers={[
            font({ weight: "bold", size: 12 }),
            foregroundStyle(muted),
          ]}
        >
          STAKED
        </Text>
        <Text
          modifiers={[
            font({ weight: "bold", size: 28 }),
            foregroundStyle(text),
          ]}
        >
          {props.todayStepsLabel}
        </Text>
        <Text modifiers={[font({ size: 12 }), foregroundStyle(muted)]}>
          {props.targetSteps > 0
            ? `${pct}% of ${props.targetStepsLabel}`
            : props.challengeName}
        </Text>
        <ProgressView value={props.progress} modifiers={[padding({ top: 6 })]} />
        <Text modifiers={[font({ size: 11 }), foregroundStyle(accent)]}>
          #{props.yourRank} of {props.totalRacers}
        </Text>
      </VStack>
    );
  }

  const lines = [
    rivalLine(
      props.rival1Name,
      props.rival1Steps,
      props.rival1Rank,
      props.youInRival1,
    ),
    rivalLine(
      props.rival2Name,
      props.rival2Steps,
      props.rival2Rank,
      props.youInRival2,
    ),
    rivalLine(
      props.rival3Name,
      props.rival3Steps,
      props.rival3Rank,
      props.youInRival3,
    ),
  ].filter(Boolean);

  return (
    <VStack modifiers={[padding({ all: 14 })]}>
      <HStack>
        <VStack>
          <Text
            modifiers={[
              font({ weight: "bold", size: 12 }),
              foregroundStyle(muted),
            ]}
          >
            STAKED
          </Text>
          <Text
            modifiers={[
              font({ weight: "bold", size: 32 }),
              foregroundStyle(text),
            ]}
          >
            {props.todayStepsLabel}
          </Text>
          <Text modifiers={[font({ size: 12 }), foregroundStyle(muted)]}>
            {props.challengeName}
          </Text>
        </VStack>
        <VStack>
          <Text
            modifiers={[
              font({ weight: "bold", size: 18 }),
              foregroundStyle(accent),
            ]}
          >
            #{props.yourRank}
          </Text>
          <Text modifiers={[font({ size: 11 }), foregroundStyle(muted)]}>
            of {props.totalRacers}
          </Text>
        </VStack>
      </HStack>

      <ProgressView value={props.progress} modifiers={[padding({ vertical: 8 })]} />

      {lines.map((line) => (
        <Text
          key={line}
          modifiers={[font({ size: 12 }), foregroundStyle(text)]}
        >
          {line}
        </Text>
      ))}
    </VStack>
  );
};

const StakedStepsWidget = createWidget(
  "StakedStepsWidget",
  StakedStepsWidgetLayout,
);

export default StakedStepsWidget;