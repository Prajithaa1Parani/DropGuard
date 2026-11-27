import { useState } from "react";
import { predictStudent } from "../api.js";
import { COURSES, NUMBER_FIELDS, YES_NO_FIELDS, EMPTY_FORM, SAMPLES, friendlyMessage } from "../formConfig.js";
import ResultCard from "../components/ResultCard.jsx";

export default function Predict({ history, addToHistory }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [result, setResult] = useState(null);   // the API's answer
  const [error, setError] = useState(null);     // { message, details }
  const [loading, setLoading] = useState(false);

  function setField(name, value) {
    setForm({ ...form, [name]: value });
  }

  function loadSample(values) {
    setForm(values);
    setResult(null);
    setError(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    // The form keeps text; the API needs numbers.
    const student = {};
    for (const [name, value] of Object.entries(form)) {
      student[name] = value === "" ? null : Number(value);
    }

    try {
      const answer = await predictStudent(student);   // <-- the real backend prediction
      setResult(answer);
      addToHistory({
        id: Date.now(),
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        course: COURSES.find((c) => c.code === student.course)?.name,
        age: student.age,
        probability: answer.dropout_probability,
        level: answer.risk_level,
      });
    } catch (problem) {
      setResult(null);
      setError(problem);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <header className="page-head">
        <p className="overline">Assess a student</p>
        <h1>Dropout risk assessment</h1>
        <p className="lead">
          Enter the student's first-year record. The details are sent to the model and nothing is stored.
        </p>
      </header>

      <div className="assess">
        {/* ---------------- The form ---------------- */}
        <form className="panel form" onSubmit={handleSubmit}>
          <div className="examples">
            <span>Examples</span>
            {SAMPLES.map((sample) => (
              <button type="button" key={sample.label} className="link-btn" onClick={() => loadSample(sample.values)}>
                {sample.label}
              </button>
            ))}
            <button type="button" className="link-btn link-muted" onClick={() => loadSample(EMPTY_FORM)}>
              Clear form
            </button>
          </div>

          <FormSection title="Student" text="Who the student is and how they entered.">
            <label className="field field-wide">
              <span>Course</span>
              <select value={form.course} onChange={(e) => setField("course", e.target.value)} required>
                <option value="">Select a course</option>
                {COURSES.map((c) => (
                  <option key={c.code} value={c.code}>{c.name}</option>
                ))}
              </select>
            </label>
            {NUMBER_FIELDS.profile.map((f) => (
              <NumberField key={f.name} field={f} value={form[f.name]} onChange={setField} />
            ))}
            <Toggle
              label="Attendance"
              value={form.daytime_attendance}
              onChange={(v) => setField("daytime_attendance", v)}
              options={[{ value: 1, text: "Daytime" }, { value: 0, text: "Evening" }]}
            />
          </FormSection>

          <FormSection title="Finances" text="Fee status this academic year.">
            {YES_NO_FIELDS.map((f) => (
              <Toggle
                key={f.name}
                label={f.label}
                value={form[f.name]}
                onChange={(v) => setField(f.name, v)}
                options={[{ value: 1, text: "Yes" }, { value: 0, text: "No" }]}
              />
            ))}
          </FormSection>

          <FormSection title="1st semester" text={<PassRate enrolled={form.sem1_enrolled} passed={form.sem1_approved} />}>
            {NUMBER_FIELDS.sem1.map((f) => (
              <NumberField key={f.name} field={f} value={form[f.name]} onChange={setField} />
            ))}
          </FormSection>

          <FormSection title="2nd semester" text={<PassRate enrolled={form.sem2_enrolled} passed={form.sem2_approved} />}>
            {NUMBER_FIELDS.sem2.map((f) => (
              <NumberField key={f.name} field={f} value={form[f.name]} onChange={setField} />
            ))}
          </FormSection>

          <div className="form-foot">
            <button className="btn btn-primary" type="submit" disabled={loading}>
              {loading ? "Assessing…" : "Assess risk"}
            </button>
            <span className="muted">All fields are required.</span>
          </div>
        </form>

        {/* ---------------- The result ---------------- */}
        <aside className="assess-side" aria-live="polite">
          {error && (
            <div className="notice notice-error" role="alert">
              <strong>{error.message}</strong>
              {error.details.length > 0 && (
                <ul>
                  {error.details.map((detail) => (
                    <li key={detail}>{friendlyMessage(detail)}</li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {result && <ResultCard result={result} loading={loading} />}

          {!result && !error && (
            <div className="panel empty">
              <h2>No assessment yet</h2>
              <p>Complete the form and choose <strong>Assess risk</strong>. The result appears here.</p>
            </div>
          )}

          {history.length > 0 && (
            <div className="panel history">
              <h2>This session</h2>
              <ul>
                {history.map((item) => (
                  <li key={item.id}>
                    <span className={`dot ${item.level.toLowerCase()}`} />
                    <span className="history-who">
                      {item.course}, age {item.age}
                    </span>
                    <span className="mono">{Math.round(item.probability * 100)}%</span>
                    <span className="mono muted">{item.time}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </>
  );
}

/* ---------- Small form pieces ---------- */

// One row of the form: title and helper text on the left, fields on the right
function FormSection({ title, text, children }) {
  return (
    <fieldset className="form-section">
      <div className="form-section-head">
        <legend>{title}</legend>
        <div className="form-section-text">{text}</div>
      </div>
      <div className="field-grid">{children}</div>
    </fieldset>
  );
}

// Live helper under each semester title, e.g. "4 of 6 passed · 67%"
function PassRate({ enrolled, passed }) {
  if (enrolled === "" || passed === "") return "Subjects taken and the average grade.";
  if (Number(passed) > Number(enrolled)) {
    return <span className="text-error">Passed cannot be more than enrolled.</span>;
  }
  if (Number(enrolled) === 0) return "Not enrolled in any subject.";
  return (
    <span>
      {passed} of {enrolled} passed ({Math.round((passed / enrolled) * 100)}%)
    </span>
  );
}

function NumberField({ field, value, onChange }) {
  return (
    <label className="field">
      <span>{field.label}</span>
      <input
        placeholder={field.hint}
        type="number"
        inputMode="decimal"
        value={value}
        min={field.min}
        max={field.max}
        step={field.step}
        onChange={(e) => onChange(field.name, e.target.value)}
        required
      />
    </label>
  );
}

function Toggle({ label, value, onChange, options }) {
  return (
    <div className="field">
      <span>{label}</span>
      <div className="toggle" role="group" aria-label={label}>
        {options.map((option) => (
          <button
            type="button"
            key={option.value}
            className={Number(value) === option.value ? "toggle-option active" : "toggle-option"}
            aria-pressed={Number(value) === option.value}
            onClick={() => onChange(option.value)}
          >
            {option.text}
          </button>
        ))}
      </div>
    </div>
  );
}
