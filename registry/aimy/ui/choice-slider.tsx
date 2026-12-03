"use client"

import { useId, useState } from "react"
import { Button } from "@/components/button"
import { cn } from "@/lib/utils"
import { useAnnounce } from "@/lib/announce"

// A number AiMY asks the person to choose, on a slider (Tool UI's Parameter
// Slider): a discount, a budget, how many contacts. The value and what it
// means sit beside it in words ("15%: about £1,200 off the renewal"), so the
// number earns its place; the button sends it, named with the value. Arrow
// keys, Page Up and Down, Home and End move it; it is the browser's own range
// control, so it works with every assistive technology.
//
//   <ChoiceSlider label="Discount" min={0} max={30} step={5} defaultValue={10} unit="%"
//     means={(v) => `about £${(v * 80).toLocaleString("en-GB")} off`} onPick={(v) => answer(v)} />

type ChoiceSliderProps = {
  label: string
  min: number
  max: number
  step?: number
  defaultValue?: number
  /** Shown after the value: "%", " contacts". Prefix units go in format. */
  unit?: string
  format?: (v: number) => string
  /** What this value means, in words. */
  means?: (v: number) => string
  onPick: (v: number) => void
  /** Already chosen (from history). */
  picked?: number
  className?: string
}

export function ChoiceSlider({ label, min, max, step = 1, defaultValue, unit = "", format, means, onPick, picked, className }: ChoiceSliderProps) {
  // The start value is kept inside the range, so the button never sends something the range doesn't allow.
  const clamp = (n: number) => Math.min(max, Math.max(min, n))
  const [v, setV] = useState(() => clamp(defaultValue ?? min))
  const [sent, setSent] = useState<number | null>(null)
  const id = useId()
  const done = picked ?? sent
  const shown = done ?? v
  const say = (n: number) => (format ? format(n) : `${n.toLocaleString("en-GB")}${unit}`)
  const pct = max > min ? ((shown - min) / (max - min)) * 100 : 0
  useAnnounce(say(shown))
  return (
    <div data-slot="choice-slider" className={cn("flex flex-col gap-2", className)}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <label htmlFor={id} className="text-xs font-semibold text-ink">
          {label}
        </label>
        <output htmlFor={id} className="text-meta font-semibold text-ink tabular-nums">
          {say(shown)}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={shown}
        disabled={done !== null}
        aria-valuetext={means ? `${say(shown)}: ${means(shown)}` : say(shown)}
        onChange={(e) => setV(Number(e.target.value))}
        // A 24px target with the 6px track drawn through its middle.
        className="h-6 w-full cursor-pointer appearance-none bg-transparent accent-brand disabled:cursor-default"
        style={{
          background: `linear-gradient(to right, var(--brand) ${pct}%, var(--w10) ${pct}%) center / 100% 6px no-repeat`,
          borderRadius: "var(--r-pill)",
        }}
      />
      <div className="flex justify-between text-2xs font-medium text-ink-secondary tabular-nums" aria-hidden="true">
        <span>{say(min)}</span>
        <span>{say(max)}</span>
      </div>
      {means ? <p className="text-xs text-ink">{means(shown)}</p> : null}
      {done === null ? (
        <Button
          size="sm"
          variant="brand"
          className="self-start"
          onClick={() => {
            setSent(v)
            onPick(v)
          }}
        >
          Use {say(v)}
        </Button>
      ) : (
        <p className="text-xs font-semibold text-ok-text" role="status">
          You chose {say(done)}
        </p>
      )}
    </div>
  )
}
