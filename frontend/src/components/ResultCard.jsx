// Shows the prediction that came back from the API.
import Gauge from "./Gauge.jsx";

const NEXT_STEP = {
  High: "Students with a record like this have usually left. Arrange a meeting with an advisor soon and review study load, tutoring and fee support.",
  Medium: "The model is unsure about this student. A short check-in now, and a closer look after next semester, is recommended.",
  Low: "This record resembles students who stayed. No special action is suggested; keep the usual support available.",
};

export default function ResultCard({ result, loading }) {
  const level = result.risk_level; // "Low" | "Medium" | "High"

  return (
    <div className={`card result ${level.toLowerCase()} ${loading ? "is-loading" : ""}`}>
      <div className="result-top">
        <h2>Dropout risk</h2>
        <span className="pill">Model v{result.model_version}</span>
      </div>

      <Gauge probability={result.dropout_probability} level={level} />

      <div className="result-facts">
        <div>
          <span>Prediction</span>
          <strong>{result.prediction}</strong>
        </div>
        <div>
          <span>Confidence</span>
          <strong>{Math.round(result.confidence * 100)}%</strong>
        </div>
      </div>

      <div className="next-step">
        <h3>Suggested next step</h3>
        <p>{NEXT_STEP[level]}</p>
      </div>

      <p className="footnote">
        An estimate from past student records, not a certainty. Use it to start a conversation,
        never as an automatic decision.
      </p>
    </div>
  );
}
