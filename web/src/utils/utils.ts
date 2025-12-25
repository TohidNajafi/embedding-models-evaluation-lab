/**
 * Utility functions for value visualization and styling.
 */

export type Label = "correct" | "partial" | "wrong";

/**
 * Get text color class based on value score.
 * 
 * @param value - Value between 0 and 1
 * @returns Tailwind CSS text color class
 */
export function getValueTextColor(value: number): string {
  if (value >= 0.95) {
    return "text-emerald-500";
  } else if (value >= 0.9) {
    return "text-lime-500";
  } else if (value >= 0.8) {
    return "text-yellow-500";
  } else if (value >= 0.7) {
    return "text-orange-500";
  } else {
    return "text-red-500";
  }
}

/**
 * Get background color class based on value score with 20% opacity.
 * 
 * @param value - Value between 0 and 1
 * @returns Tailwind CSS background color class with 20% opacity
 */
export function getValueBgColor(value: number): string {
  if (value >= 0.95) {
    return "bg-emerald-500/10";
  } else if (value >= 0.9) {
    return "bg-lime-500/10";
  } else if (value >= 0.8) {
    return "bg-yellow-500/10";
  } else if (value >= 0.7) {
    return "bg-orange-500/10";
  } else {
    return "bg-red-500/10";
  }
}

/**
 * Get text color class based on score value.
 * 
 * @param score - Score value between 0 and 1
 * @returns Tailwind CSS text color class
 */
export function getScoreTextColor(score: number): string {
  if (score >= 0.8) {
    return "text-emerald-500";
  } else if (score >= 0.5) {
    return "text-yellow-500";
  } else {
    return "text-red-500";
  }
}

/**
 * Get button class styles for label toggle buttons.
 * 
 * @param label - The label type (correct, partial, or wrong)
 * @param isActive - Whether the button is currently active/selected
 * @returns Tailwind CSS classes for the button
 */
export function getLabelButtonClass(label: Label, isActive: boolean): string {
  const baseClass = "px-3 py-1.5 text-xs font-medium border transition";
  if (!isActive) {
    return `${baseClass} bg-slate-800/50 text-slate-400 border-slate-700 hover:bg-slate-800 hover:text-slate-300`;
  }
  switch (label) {
    case "correct":
      return `${baseClass} bg-emerald-500/20 text-emerald-300 border-emerald-500/40`;
    case "partial":
      return `${baseClass} bg-sky-500/20 text-sky-300 border-sky-500/40`;
    case "wrong":
      return `${baseClass} bg-red-500/20 text-red-300 border-red-500/40`;
    default:
      return `${baseClass} bg-slate-500/20 text-slate-300 border-slate-500/40`;
  }
}
