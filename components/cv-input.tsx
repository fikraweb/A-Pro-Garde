'use client';

import { useState } from 'react';
import { maxCvSize } from '../lib/recruitment';

export function CvInput({ label, invalid }: { label: string; invalid: string }) {
  const [error, setError] = useState(false);
  return <div className="field field-wide recruit-upload">
    <label htmlFor="recruitment-cv">{label}</label>
    <input id="recruitment-cv" required name="cv" type="file" accept=".pdf,application/pdf"
      aria-invalid={error || undefined} aria-describedby={error ? 'recruitment-cv-error' : undefined}
      onChange={event => {
        const input = event.currentTarget;
        const file = input.files?.[0];
        const invalidFile = Boolean(file && (!/\.pdf$/i.test(file.name) || file.size < 8 || file.size > maxCvSize));
        input.setCustomValidity(invalidFile ? invalid : '');
        setError(invalidFile);
      }} />
    {error && <span className="error" id="recruitment-cv-error" role="alert">{invalid}</span>}
  </div>;
}
