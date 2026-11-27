import { FEATURE_LABELS } from "../formConfig.js";

const percent = (value) => `${Math.round(value * 100)}%`;

export default function Dashboard({ modelInfo, goTo }) {
  return (
    <>
      {/* ---------- Welcome card ---------- */}
      <section className="card welcome">
        <div>
          <span className="pill pill-primary">Student dropout early warning</span>
          <h1>Find the students who need a conversation, before they leave.</h1>
          <p className="lead">
            DropGuard reads a student's first-year results and fee status and estimates their risk of
            dropping out. It learned from 4,424 real student records.
          </p>
          <div className="actions">
            <button className="btn btn-primary" onClick={() => goTo("predict")}>
              Assess a student
            </button>
            <button className="btn btn-soft" onClick={() => goTo("about")}>
              How it works
            </button>
          </div>
        </div>

        {modelInfo && <DropoutDonut rate={modelInfo.dropout_rate} total={modelInfo.total_students} />}
      </section>

      {!modelInfo && <p className="muted">Model figures appear here once the API is connected.</p>}

      {modelInfo && (
        <>
          {/* ---------- Key figures ---------- */}
          <section className="stats" aria-label="Key figures">
            <Stat tone="periwinkle" value={modelInfo.total_students.toLocaleString()} label="Student records" note="Used to train and test" />
            <Stat tone="mint" value={percent(modelInfo.test_metrics.Recall)} label="Dropouts detected" note="Recall on unseen students" />
            <Stat tone="peach" value={percent(modelInfo.test_metrics.Precision)} label="Alerts that were right" note="Precision on unseen students" />
            <Stat tone="periwinkle" value={modelInfo.test_metrics["ROC-AUC"].toFixed(2)} label="ROC-AUC score" note="1.00 is perfect" />
          </section>

          <div className="split">
            {/* ---------- Model comparison ---------- */}
            <section className="card">
              <div className="card-head">
                <h2>Models compared</h2>
                <p>F1 score on the validation set. The model in use is highlighted.</p>
              </div>
              <div className="model-list">
                {[...modelInfo.model_comparison]
                  .filter((m) => m.type !== "Baseline")
                  .sort((a, b) => b.f1 - a.f1)
                  .map((m) => {
                    const inUse = m.model === modelInfo.model_name;
                    return (
                      <div className={inUse ? "model-row in-use" : "model-row"} key={m.model} title={`Recall ${m.recall} · ROC-AUC ${m.roc_auc}`}>
                        <span className="model-name">
                          {m.model}
                          {inUse && <span className="pill pill-primary">In use</span>}
                        </span>
                        <span className="track"><span style={{ width: `${m.f1 * 100}%` }} /></span>
                        <span className="model-score">{m.f1.toFixed(3)}</span>
                      </div>
                    );
                  })}
              </div>
              <p className="footnote">The baseline, which always answers "Not Dropout", scores 0.000.</p>
            </section>

            {/* ---------- What drives a prediction ---------- */}
            <section className="card">
              <div className="card-head">
                <h2>What drives a prediction</h2>
                <p>How much the model relies on each input.</p>
              </div>
              <ol className="drivers">
                {modelInfo.top_features.map((f, index) => (
                  <li key={f.feature}>
                    <span className="driver-rank">{index + 1}</span>
                    <div>
                      <span>{FEATURE_LABELS[f.feature] || f.feature}</span>
                      <span className="track">
                        <span style={{ width: `${Math.max((f.importance / modelInfo.top_features[0].importance) * 100, 3)}%` }} />
                      </span>
                    </div>
                  </li>
                ))}
              </ol>
              <p className="footnote">Shows what the model uses to predict, not what causes a student to leave.</p>
            </section>
          </div>

          {/* ---------- How to read a result ---------- */}
          <section className="bands">
            <div className="band low">
              <span className="band-range">Below 35%</span>
              <h3>Low risk</h3>
              <p>The record resembles students who stayed. No special action.</p>
            </div>
            <div className="band medium">
              <span className="band-range">35% to 65%</span>
              <h3>Medium risk</h3>
              <p>The model is unsure. Worth a short check-in and a closer look next semester.</p>
            </div>
            <div className="band high">
              <span className="band-range">65% and above</span>
              <h3>High risk</h3>
              <p>The record resembles students who left. Arrange a meeting with an advisor.</p>
            </div>
          </section>
        </>
      )}
    </>
  );
}

function Stat({ tone, value, label, note }) {
  return (
    <div className={`card stat ${tone}`}>
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
      <div className="stat-note">{note}</div>
    </div>
  );
}

// Donut chart: share of students in the dataset who dropped out
function DropoutDonut({ rate, total }) {
  const circumference = 2 * Math.PI * 54;
  const dropped = Math.round(rate * total);
  return (
    <div className="donut">
      <svg viewBox="0 0 140 140" role="img" aria-label={`${percent(rate)} of students dropped out`}>
        <circle className="donut-rest" cx="70" cy="70" r="54" />
        <circle
          className="donut-part"
          cx="70" cy="70" r="54"
          strokeDasharray={`${rate * circumference - 4} ${circumference}`}
          transform="rotate(-90 70 70)"
        />
        <text x="70" y="68" className="donut-number">{percent(rate)}</text>
        <text x="70" y="86" className="donut-caption">dropped out</text>
      </svg>
      <ul className="legend">
        <li><span className="swatch coral" />Dropped out <strong>{dropped.toLocaleString()}</strong></li>
        <li><span className="swatch periwinkle" />Stayed or graduated <strong>{(total - dropped).toLocaleString()}</strong></li>
      </ul>
    </div>
  );
}
