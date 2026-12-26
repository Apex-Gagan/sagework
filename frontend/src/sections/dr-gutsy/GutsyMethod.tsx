/** How DrGutsy approaches a question, and the limits of health education. */
export function GutsyMethod() {
  return (
    <div className="sec dark">
      <div className="wrap two">
        <div className="c-l">
          <p className="label">
            <span>
              How <span className="keep-case">DrGutsy</span> approaches a question
            </span>
          </p>
          <h2 className="d2">Listen. Investigate. Explain. Connect.</h2>
        </div>
        <div className="c-r">
          <p className="lede" style={{ color: 'var(--ink)' }}>
            We start with real questions, examine the evidence and translate complex science into
            clear, accessible explanations. We acknowledge uncertainty and respect individual
            differences.
          </p>
          <p className="muted">
            DrGutsy provides health education; it does not diagnose conditions, prescribe treatment
            or replace individual medical care.
          </p>
        </div>
      </div>
    </div>
  );
}
