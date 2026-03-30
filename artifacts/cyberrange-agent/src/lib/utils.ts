import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPercentage(value: number | undefined): string {
  if (value === undefined || isNaN(value)) return "0.0%";
  return `${(value * 100).toFixed(1)}%`;
}

export function formatNumber(value: number | undefined): string {
  if (value === undefined || isNaN(value)) return "0.0";
  return value.toFixed(1);
}
