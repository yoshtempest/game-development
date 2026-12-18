import type { CSSProperties } from "react";
import styles from "./styles.module.css";
import type { Props } from "./types";

/** Classes customizadas substituem as do módulo quando o botão específico as declara. */
export function getAbilityClass(
  key: keyof CustomAbilityClasses,
  customClasses?: CustomAbilityClasses,
) {
  return customClasses?.[key] ?? styles[key];
}

type BaseClassOptions = Pick<
  Props,
  "type" | "ready" | "disabled" | "full" | "className" | "customClasses" | "extraProps"
> & { locked: boolean };

/** Estado visual (ready/active/depleted/locked) resolvido antes do JSX. */
export function getBaseClasses({
  type,
  ready = true,
  full = false,
  className,
  customClasses,
  extraProps,
  locked,
}: BaseClassOptions): string {
  const c = (key: keyof CustomAbilityClasses) =>
    getAbilityClass(key, customClasses);

  return [
    c("button"),
    type !== "combo" && "abilityButton",
    type === "standard" && ready ? c("ready") : "",
    type === "custom" && extraProps?.active ? c("active") : "",
    type === "custom" && extraProps?.depleted ? c("depleted") : "",
    full ? c("full") : "",
    locked ? "abilityDisabled" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");
}

type StyleOptions = Pick<
  Props,
  | "style"
  | "image"
  | "imageSize"
  | "imagePosition"
  | "type"
  | "accent"
  | "background"
>;

/** Imagem de fundo e accent de domínio viram estilo inline do mesmo jeito. */
export function getButtonStyle({
  style,
  image,
  imageSize = "cover",
  imagePosition = "center",
  type,
  accent,
  background,
}: StyleOptions): CSSProperties {
  return {
    ...style,

    ...(image && {
      backgroundImage: `url("${image}")`,
      backgroundSize: imageSize,
      backgroundPosition: imagePosition,
      backgroundRepeat: "no-repeat",
    }),

    ...(type === "domain" && {
      "--domain-accent": accent,
      ...(background && {
        backgroundImage: `url("${background}")`,
      }),
    }),
  };
}
