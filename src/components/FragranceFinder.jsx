import { useState } from "react";
import { Link } from "react-router-dom";
import { ShoppingBag, ArrowLeft, RotateCcw } from "lucide-react";
import { money } from "../data/products";
import { QUESTIONS, isComplete, recommend } from "../lib/quiz";
import ProductVisual, { productImageSrc } from "./ProductVisual";
import { Button } from "./UI";
import { useAddToBag } from "./FlyToBag";

/**
 * FIND YOUR NOTE: a short, no-login, no-email fragrance finder.
 * Answers live in component state. The result is a deterministic weighted
 * suggestion (see lib/quiz.js) and always reads name/price from the catalogue.
 */
export default function FragranceFinder() {
  const [step, setStep] = useState(0); // 0..2 questions, 3 = result
  const [answers, setAnswers] = useState({});
  const addToBag = useAddToBag();
  const done = step >= QUESTIONS.length;
  const q = QUESTIONS[Math.min(step, QUESTIONS.length - 1)];
  const result = done && isComplete(answers) ? recommend(answers) : null;
  const restart = () => {
    setAnswers({});
    setStep(0);
  };

  return (
    <section className="finder-section" id="finder" aria-labelledby="finder-heading">
      <div className="finder-intro" data-reveal>
        <p className="eyebrow">FIND YOUR NOTE</p>
        <h2 className="display" id="finder-heading">
          NOT SURE
          <br />
          WHERE TO
          <br />
          BEGIN?
        </h2>
        <p>
          Three quick questions. No sign-up, no email. We will point you to the
          fragrance that matches your mood.
        </p>
        <p className="sample-note">
          A playful style suggestion based on your answers. It is not a medical,
          allergy or scientific personalisation.
        </p>
      </div>

      <div className="finder-card" data-reveal>
        {/* Persistent live region: announces the result without moving focus. */}
        <p className="sr-only" role="status" aria-live="polite">
          {result
            ? `Your note is ${result.name}. ${result.tagline} ${money(result.price)}.`
            : ""}
        </p>
        {!done ? (
          <form
            key={step}
            className="finder-step"
            onSubmit={(e) => {
              e.preventDefault();
              if (answers[q.id]) setStep(step + 1);
            }}
          >
            <p className="finder-progress" aria-hidden="true">
              <span style={{ width: `${((step + 1) / QUESTIONS.length) * 100}%` }} />
            </p>
            <fieldset>
              <legend>
                <span className="finder-count">
                  Question {step + 1} of {QUESTIONS.length}
                </span>
                {q.prompt}
              </legend>
              <div className="finder-options">
                {q.options.map((o) => (
                  <label key={o.id} className="finder-option">
                    <input
                      type="radio"
                      name={q.id}
                      value={o.id}
                      checked={answers[q.id] === o.id}
                      onChange={() => setAnswers({ ...answers, [q.id]: o.id })}
                    />
                    <span>{o.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="finder-actions">
              <button
                type="button"
                className="finder-back"
                disabled={step === 0}
                onClick={() => setStep(step - 1)}
              >
                <ArrowLeft size={18} aria-hidden="true" /> Back
              </button>
              <button type="submit" className="btn" disabled={!answers[q.id]}>
                {step === QUESTIONS.length - 1 ? "Show my note" : "Next"}
              </button>
            </div>
          </form>
        ) : (
          <div key="result" className="finder-step finder-result">
            {result && (
              <div
                className="finder-result-grid"
                data-fly-scope
                data-fly-src={productImageSrc(result)}
              >
                <div className="finder-bottle" style={{ background: result.bg }}>
                  <ProductVisual product={result} flySource />
                </div>
                <div>
                  <p className="eyebrow">YOUR NOTE</p>
                  <h3 className="display">{result.name.toUpperCase()}</h3>
                  <p className="finder-tagline">{result.tagline}</p>
                  <p className="finder-meta">
                    {result.family} · {result.size} ·{" "}
                    <strong>{money(result.price)}</strong>
                  </p>
                  <div className="finder-result-actions">
                    <Button to={`/product/${result.id}`} className="btn-outline">
                      View fragrance
                    </Button>
                    <button
                      type="button"
                      className="btn"
                      onClick={(e) =>
                        addToBag(
                          result,
                          1,
                          e.currentTarget.closest("[data-fly-scope]"),
                        )
                      }
                    >
                      <ShoppingBag size={18} aria-hidden="true" /> Add to bag
                    </button>
                  </div>
                </div>
              </div>
            )}
            <div className="finder-actions finder-actions-end">
              <button
                type="button"
                className="finder-back"
                onClick={() => setStep(QUESTIONS.length - 1)}
              >
                <ArrowLeft size={18} aria-hidden="true" /> Back
              </button>
              <button type="button" className="finder-back" onClick={restart}>
                <RotateCcw size={18} aria-hidden="true" /> Restart
              </button>
              <Link className="text-link" to="/shop">
                Browse all
              </Link>
            </div>
            <p className="sample-note">
              A style suggestion only. Sample price from the concept catalogue.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
