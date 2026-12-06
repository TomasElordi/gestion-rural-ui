/** Primer error de un campo del formulario, si hay. */
export function FieldError({ errors }: { errors?: string[] }) {
  if (!errors?.length) return null;
  return <p className="text-xs text-error-text mt-1">{errors[0]}</p>;
}
