import { SegmentedControl, Slider } from '../../../design-system'
import type { Scenario } from '../state'
import { FREQ_OPTIONS } from './ParameterPanel'
import styles from './ChartControls.module.css'

/*
 * The rate, the horizon and the compounding, repeated in the expanded chart
 * so the chart can be changed and watched without closing it. They write to
 * the same scenario as the controls on the page, so the two stay in step.
 */
export function ChartControls({
  scenario,
  onChange,
}: {
  scenario: Scenario
  onChange: (patch: Partial<Scenario>) => void
}) {
  return (
    <div className={`${styles.row} fieldBand`}>
      <Slider
        label="Annual rate"
        value={scenario.ratePct}
        onChange={(ratePct) => onChange({ ratePct })}
        min={0}
        max={20}
        step={0.1}
        editable
        inputMax={1000}
        suffix="%"
        precision={1}
      />
      <Slider
        label={scenario.mode === 'pv' ? 'Time until paid' : 'Time horizon'}
        value={scenario.years}
        onChange={(years) => onChange({ years })}
        min={1}
        max={60}
        step={1}
        editable
        inputMax={1000}
        suffix="years"
      />
      <SegmentedControl
        label="Compounding"
        options={FREQ_OPTIONS}
        value={scenario.frequency}
        onChange={(frequency) => onChange({ frequency })}
      />
    </div>
  )
}
