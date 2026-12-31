import { RoleplayScenario } from '../../types/roleplayGame';
import { DEMO_SCENARIOS } from './demoScenarios';
import { HSK3_PART1_SCENARIOS } from './hsk3Part1';
import { HSK3_PART2_SCENARIOS } from './hsk3Part2';
import { HSK4_PART1_SCENARIOS } from './hsk4Part1';

// Chặng 5/6: import { HSK4_PART2_SCENARIOS } from './hsk4Part2';
// Chặng 6/6: import { EXPANDED_NPC_SCENARIOS } from './expandedNpc';

export const ALL_ROLEPLAY_SCENARIOS: RoleplayScenario[] = [
  ...DEMO_SCENARIOS,
  ...HSK3_PART1_SCENARIOS,
  ...HSK3_PART2_SCENARIOS,
  ...HSK4_PART1_SCENARIOS,
  // Batches 5–6 append cleanly here without changing any UI code.
];

export const SCENARIO_BY_ID: Record<string, RoleplayScenario> =
  Object.fromEntries(ALL_ROLEPLAY_SCENARIOS.map((s) => [s.id, s]));
