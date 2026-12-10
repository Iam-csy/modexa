import { useSimulator } from '../context/SimulatorContext';

const FIELDS = [
  { name: 'inputTokens', label: 'Input tokens per request' },
  { name: 'outputTokens', label: 'Output tokens per request' },
  { name: 'requestsPerDay', label: 'Requests per day' },
  { name: 'days', label: 'Number of days' },
];

// The four workload inputs. Shared by the Simulator and the Compare page,
// so both always use the same numbers.
export default function WorkloadForm() {
  const { workload, workloadErrors, updateField } = useSimulator();

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {FIELDS.map((field) => (
        <div key={field.name}>
          <label htmlFor={field.name} className="label">
            {field.label}
          </label>
          <input
            id={field.name}
            type="number"
            inputMode="numeric"
            min="0"
            step="1"
            className="input tabular-nums"
            value={workload[field.name]}
            onChange={(event) => updateField(field.name, event.target.value)}
            aria-invalid={workloadErrors[field.name] ? 'true' : 'false'}
            aria-describedby={workloadErrors[field.name] ? `${field.name}-error` : undefined}
          />
          {workloadErrors[field.name] && (
            <p id={`${field.name}-error`} className="mt-1 text-xs text-red-600">
              {workloadErrors[field.name]}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}
