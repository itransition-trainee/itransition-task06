"use client"

import {
  ActionIcon,
  Box,
  Group,
  NumberInput,
  Paper,
  SegmentedControl,
  Select,
  TextInput,
  Tooltip,
} from "@mantine/core"
import { LayoutGrid, Shuffle, Table2 } from "lucide-react"
import type { LocaleOptionDto } from "@/shared/types/locale.types"
import { MOVIE_LIMITS } from "@/shared/constants/movies.constants"
import {
  RATE_DECIMAL_SCALE,
  RATE_STEP,
  VIEW_MODES,
} from "../constants/movies.constants"
import type { MovieFiltersState, ViewMode } from "../types/movies.types"
import { generateRandomSeed } from "../utils/seed.utils"

interface IMoviesToolbar {
  locales: LocaleOptionDto[]
  isLocalesLoading: boolean
  filters: MovieFiltersState
  viewMode: ViewMode
  onFilterChange: <K extends keyof MovieFiltersState>(
    key: K,
    value: MovieFiltersState[K],
  ) => void
  onViewModeChange: (mode: ViewMode) => void
}

export default function MoviesToolbar({
  locales,
  isLocalesLoading,
  filters,
  viewMode,
  onFilterChange,
  onViewModeChange,
}: IMoviesToolbar) {
  const localeOptions = locales.map((item) => ({
    value: item.code,
    label: item.label,
  }))

  const handleRateChange = (
    key: "likes" | "reviews",
    value: string | number,
  ) => {
    if (typeof value === "number" && Number.isFinite(value)) {
      onFilterChange(key, value)
    }
  }

  return (
    <Paper
      withBorder
      p="sm"
      bg="white"
      style={{
        borderColor: "var(--border-subtle)",
        overflowX: "auto",
      }}
    >
      <Group gap="sm" wrap="nowrap" align="flex-end" justify="space-between">
        <Group gap="sm" wrap="nowrap" align="flex-end">
          <Select
            label="Language"
            size="sm"
            w={185}
            allowDeselect={false}
            disabled={isLocalesLoading}
            data={localeOptions}
            value={filters.locale || null}
            onChange={(value) => {
              if (value) {
                onFilterChange("locale", value)
              }
            }}
          />

          <TextInput
            label="Seed"
            size="sm"
            w={225}
            maxLength={MOVIE_LIMITS.MAX_SEED_LENGTH}
            value={filters.seed}
            onChange={(event) =>
              onFilterChange("seed", event.currentTarget.value)
            }
            styles={{
              input: { fontFamily: "var(--font-jetbrains-mono)" },
            }}
            rightSection={
              <Tooltip label="Generate random seed" withArrow>
                <ActionIcon
                  variant="subtle"
                  color="dark"
                  size="sm"
                  aria-label="Generate random seed"
                  onClick={() => onFilterChange("seed", generateRandomSeed())}
                >
                  <Shuffle size={14} />
                </ActionIcon>
              </Tooltip>
            }
          />

          <NumberInput
            label="Likes"
            size="sm"
            w={110}
            min={MOVIE_LIMITS.MIN_RATE}
            max={MOVIE_LIMITS.MAX_RATE}
            step={RATE_STEP}
            decimalScale={RATE_DECIMAL_SCALE}
            clampBehavior="strict"
            allowNegative={false}
            value={filters.likes}
            onChange={(value) => handleRateChange("likes", value)}
          />

          <NumberInput
            label="Reviews"
            size="sm"
            w={110}
            min={MOVIE_LIMITS.MIN_RATE}
            max={MOVIE_LIMITS.MAX_RATE}
            step={RATE_STEP}
            decimalScale={RATE_DECIMAL_SCALE}
            clampBehavior="strict"
            allowNegative={false}
            value={filters.reviews}
            onChange={(value) => handleRateChange("reviews", value)}
          />
        </Group>

        <Box style={{ flexShrink: 0 }}>
          <SegmentedControl
            size="sm"
            value={viewMode}
            onChange={(value) => onViewModeChange(value as ViewMode)}
            data={[
              {
                value: VIEW_MODES.TABLE,
                label: (
                  <Group gap={6} wrap="nowrap">
                    <Table2 size={14} />
                    <span>Table</span>
                  </Group>
                ),
              },
              {
                value: VIEW_MODES.GALLERY,
                label: (
                  <Group gap={6} wrap="nowrap">
                    <LayoutGrid size={14} />
                    <span>Gallery</span>
                  </Group>
                ),
              },
            ]}
          />
        </Box>
      </Group>
    </Paper>
  )
}
