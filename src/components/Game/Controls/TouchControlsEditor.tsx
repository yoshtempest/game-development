import { useEffect } from "react";
import { useTouchControlsLayout } from "@/contexts/TouchControlsLayoutContext";
import {
  CONTROL_OPACITY_RANGE,
  CONTROL_SCALE_RANGE,
} from "@/utils/touchControlsSettings";
import styles from "./touchControlsEditor.module.css";

type SliderProps = {
  label: string;
  range: { min: number; max: number };
  value: number;
  onChange: (value: number) => void;
};

function ControlSlider({ label, range, value, onChange }: SliderProps) {
  return (
    <label className={styles.slider}>
      <span>
        {label} {Math.round(value * 100)}%
      </span>
      <input
        type="range"
        min={range.min}
        max={range.max}
        step={0.05}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </label>
  );
}

type ToggleProps = {
  label: string;
  isOn: boolean;
  onChange: (isOn: boolean) => void;
};

function ControlToggle({ label, isOn, onChange }: ToggleProps) {
  return (
    <button
      type="button"
      className={styles.button}
      aria-pressed={isOn}
      onClick={() => onChange(!isOn)}
    >
      {label}: {isOn ? "ON" : "OFF"}
    </button>
  );
}

export function TouchControlsEditor() {
  const {
    settings,
    updateSettings,
    isEditing,
    stopEditing,
    resetLayout,
    mirrorLayout,
  } = useTouchControlsLayout();

  useEffect(() => {
    if (!isEditing) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" || e.key === "Enter") {
        e.preventDefault();
        stopEditing();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isEditing, stopEditing]);

  if (!isEditing) return null;

  return (
    <div className={styles.overlay}>
      <div className={styles.panel}>
        <p className={styles.title}>Posicionar controles</p>
        <p className={styles.hint}>Arraste o direcional e cada botão para onde quiser.</p>
        <div className={styles.sliders}>
          <ControlSlider
            label="Direcional"
            range={CONTROL_SCALE_RANGE}
            value={settings.movementScale}
            onChange={(movementScale) => updateSettings({ movementScale })}
          />
          <ControlSlider
            label="Botões"
            range={CONTROL_SCALE_RANGE}
            value={settings.buttonsScale}
            onChange={(buttonsScale) => updateSettings({ buttonsScale })}
          />
          <ControlSlider
            label="Opacidade"
            range={CONTROL_OPACITY_RANGE}
            value={settings.opacity}
            onChange={(opacity) => updateSettings({ opacity })}
          />
        </div>
        <div className={styles.actions}>
          <ControlToggle
            label="Joystick flutuante"
            isOn={settings.floatingJoystick}
            onChange={(floatingJoystick) => updateSettings({ floatingJoystick })}
          />
          <ControlToggle
            label="Botão de dash"
            isOn={settings.dashButton}
            onChange={(dashButton) => updateSettings({ dashButton })}
          />
        </div>
        <div className={styles.actions}>
          <button type="button" className={styles.button} onClick={resetLayout}>
            Resetar
          </button>
          <button type="button" className={styles.button} onClick={mirrorLayout}>
            Inverter lados (canhoto)
          </button>
          <button type="button" className={`${styles.button} ${styles.primary}`} onClick={stopEditing}>
            Concluir
          </button>
        </div>
      </div>
    </div>
  );
}
