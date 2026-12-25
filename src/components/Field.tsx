/** One labelled line of a form, with what is wrong with it underneath */
export default function Field({
  name,
  label,
  error,
  ...input
}: { name: string; label: string; error?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className={error ? 'has-error' : undefined}>
      <span>{label}</span>
      <input name={name} aria-invalid={error ? true : undefined} aria-describedby={error ? `${name}-err` : undefined} {...input} />
      {error && (
        <small className="form__err" id={`${name}-err`}>
          {error}
        </small>
      )}
    </label>
  )
}
