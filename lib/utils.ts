import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

/**
 * Fusiona clases de Tailwind sin conflictos.
 * Usa tailwind-merge para que las clases pasadas como prop
 * sobreescriban las del componente base.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
