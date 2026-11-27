import { FEATURE_LABELS } from "../formConfig.js";

const FLOW = [
  { step: "Form", text: "An advisor enters 14 details about one student." },
  { step: "React app", text: "Sends them to the API as JSON." },
  { step: "Flask API", text: "Checks every value, then passes them on." },
  { step: "Saved pipeline", text: "Builds features, scales, encodes and predicts." },
  { step: "Result", text: "Probability and risk band are shown on screen." },
];

const METRIC_NOTES = {
  Accuracy: "Share of all students classified correctly",
  Precision: "Share of dropout alerts that were right",
  Recall: "Share of real dropouts that were caught",
  F1: "Balance of precision and recall",
  "ROC-AUC": "How well students are ranked by risk",
  "PR-AUC": "Ranking quality, focused on the dropout class",
};

export default function About({ modelInfo }) {
  return (
    <>
      <header className="page-head">
        <p className="overline">Model &amp; method</p>
        <h1>How DropGuard works, and how far to trust it</h1>
        <p className="lead">
          DropGuard was built as the final project for CSE305 Machine Learning Fundamentals. Eight
          models were compared against a baseline; the one in use is a voting ensemble of Logistic
          Regression, Random Forest and Gradient Boosting.
        </p>
      </header>

      <div className="split">
        <section className="panel">
          <div className="panel-head">
            <h2>Performance on unseen students</h2>
            <p>Measured once, on a test set kept aside from all training and tuning.</p>
          </div>
          {!modelInfo && <p className="muted">Available when the API is connected.</p>}
          {modelInfo && (
            <table className="table">
              <tbody>
                {Object.entries(modelInfo.test_metrics).map(([name, value]) => (
                  <tr key={name}>
                    <td>
                      {name}
                      <div className="cell-note">{METRIC_NOTES[name]}</div>
                    </td>
                    <td className="num mono strong">{value.toFixed(3)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

        <section className="panel">
          <div className="panel-head">
            <h2>Model record</h2>
            <p>The file the API loads when it starts.</p>
          </div>
          {!modelInfo && <p className="muted">Available when the API is connected.</p>}
          {modelInfo && (
            <dl className="rows">
              <div><dt>Model</dt><dd>{modelInfo.model_name}</dd></div>
              <div><dt>Version</dt><dd className="mono">{modelInfo.model_version}</dd></div>
              <div><dt>File</dt><dd className="mono">{modelInfo.artifact}</dd></div>
              <div><dt>Trained on</dt><dd className="mono">{modelInfo.trained_on}</dd></div>
              <div><dt>Training students</dt><dd className="mono">{modelInfo.training_students.toLocaleString()}</dd></div>
              <div><dt>Test students</dt><dd className="mono">{modelInfo.test_students.toLocaleString()}</dd></div>
            </dl>
          )}
          <p className="footnote">
            Data:{" "}
            <a href="https://archive.ics.uci.edu/dataset/697/predict+students+dropout+and+academic+success" target="_blank" rel="noreferrer">
              Predict Students' Dropout and Academic Success
            </a>
            , UCI Machine Learning Repository.
          </p>
        </section>
      </div>

      <section className="panel">
        <div className="panel-head">
          <h2>What happens when you assess a student</h2>
          <p>The model is trained once in a notebook and saved. The API only loads and uses it.</p>
        </div>
        <ol className="flow">
          {FLOW.map((item, index) => (
            <li key={item.step}>
              <span className="mono muted">{String(index + 1).padStart(2, "0")}</span>
              <strong>{item.step}</strong>
              <p>{item.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <div className="split">
        <section className="panel">
          <div className="panel-head">
            <h2>Inputs the model uses</h2>
            <p>Fourteen details an institution already holds.</p>
          </div>
          <ul className="list two-col">
            {(modelInfo ? modelInfo.input_features : Object.keys(FEATURE_LABELS)).map((feature) => (
              <li key={feature}>{FEATURE_LABELS[feature] || feature}</li>
            ))}
          </ul>
          <p className="footnote">
            Gender, nationality, marital status and family background were deliberately left out, for
            fairness and privacy.
          </p>
        </section>

        <section className="panel">
          <div className="panel-head">
            <h2>Limits</h2>
            <p>What to keep in mind when reading a result.</p>
          </div>
          <ul className="list">
            <li>Trained on one institution in Portugal. Retrain on local data before real use.</li>
            <li>Needs both semesters' results, so it works after the first year, not at admission.</li>
            <li>Cannot see attendance, health, family or work, so some dropouts are missed.</li>
            <li>The percentage is a risk score, not an exact chance.</li>
            <li>It supports advisors. It must never decide anything about a student on its own.</li>
          </ul>
        </section>
      </div>
    </>
  );
}
