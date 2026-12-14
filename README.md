# UPROR Risk Calculator

An open-access, client-side risk calculator that predicts **Unplanned Return to the Operating Room (UPROR)** in pediatric patients undergoing growth-friendly surgery for Early Onset Scoliosis (EOS). The underlying model is an 8-feature logistic regression trained on 2,106 EOS patients with MCGR, TGR, or VEPTR constructs (test AUC 0.65; cohort UPROR prevalence 34.9%).

## Use it

Open <https://brlullo.github.io/eos_upror_calculator/> in any modern browser. Everything runs locally in your browser — no account, no data submission, no network calls after the page loads.

## Inputs

| Group | Variable |
| --- | --- |
| Patient features | Age at initial surgery, Sex, Pre-operative height |
| Radiographic features | Kyphosis |
| Construct features | Device type (MCGR / TGR / VEPTR), Number of superior anchors, Inferior attachment (Spine-based / Pelvic hooks) |

The calculator returns a predicted UPROR probability, a 95% bootstrap prediction interval, and a binary classification at the model's Youden's J cutoff (39.5%). Classification labels:

- **Below threshold** — predicted probability is below 39.5%, model classifies the patient as negative for UPROR.
- **Above threshold** — predicted probability is ≥ 39.5%, model classifies the patient as positive for UPROR.

Youden's J maximizes sensitivity + specificity − 1 on the held-out test set; it is a **statistical, not clinical**, cutoff.

## Research use only

This calculator is intended for **research use only** and has **not** been validated for clinical decision-making. The classification threshold maximizes Youden's J on the held-out test set and is not tied to any clinical action. Calibration was assessed on patients operated 1993–2016; UPROR prevalence has declined over time, so predicted probabilities may overestimate risk for contemporary patients pending recalibration. Always exercise clinical judgment.

## Citation

If you use this calculator, please cite the accompanying manuscript:

> Lullo et al. *Manuscript title and journal — in preparation.* DOI: forthcoming.

A versioned archive of this calculator is available at Zenodo (DOI: forthcoming after first tagged release).

## Re-use / integration

All source is plain HTML / CSS / JavaScript and uses only relative paths, so it can be dropped into any static host, institutional CMS, or web root without rewriting. The four runtime files are:

- `index.html` — page markup + styling
- `predict.js` — shared LR/SVM/MLP prediction logic
- `model_data.js` — auto-generated coefficients, scaler parameters, and metadata
- `logos/` — institutional logos

To re-export the model from a new sklearn pickle, run `python web_calculator/export_model.py` in the upstream pipeline repository; the generated `model_data.js` and `test_fixtures.json` drop in alongside the runtime files.

## Deployment

The site is deployed on Vercel from the `main` branch; every push to `main` publishes a new production build automatically.

## License

MIT — see [LICENSE](LICENSE).
