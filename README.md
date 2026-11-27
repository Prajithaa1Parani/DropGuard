# DropGuard – Student Dropout Prediction Using Machine Learning

CSE305 Machine Learning Fundamentals – Final Project (CA4) · Domain: Education

DropGuard predicts whether a student is at risk of dropping out, using first-year academic
results and financial factors. A model is trained in a Jupyter notebook, saved as one file,
served by a small Flask API, and used through a React web app.

![Architecture](architecture.png)

## Results (unseen test data)

| Metric | Baseline | Final model (Voting ensemble) |
|---|---|---|
| Accuracy | 0.679 | **0.883** |
| Precision | 0.000 | **0.805** |
| Recall | 0.000 | **0.836** |
| F1 | 0.000 | **0.820** |
| ROC-AUC | 0.500 | **0.938** |
| PR-AUC | 0.321 | **0.907** |

The final model is a soft Voting ensemble of tuned Logistic Regression, tuned Random Forest and
Gradient Boosting. It caught 178 of the 213 real dropouts in the test set.

## Project structure

```
DropGuard/
├── dataset/
│   └── data.csv                    UCI dataset (4,424 students)
├── notebooks/
│   └── final_ml_project.ipynb      all ML work: EDA, models, tuning, export
├── models/
│   ├── model_pipeline.joblib       saved pipeline (feature engineering + preprocessing + model)
│   └── model_info.json             model facts and metrics shown in the app
├── backend/
│   ├── app.py                      Flask API (/health, /model-info, /predict)
│   ├── feature_engineering.py      the one feature function shared by notebook and API
│   └── requirements.txt            backend-only dependencies (for deployment)
├── api/
│   ├── index.py                    Vercel entry point (loads backend/app.py)
│   └── requirements.txt            packages Vercel installs for the API
├── frontend/
│   ├── src/
│   │   ├── App.jsx                 page switching, API status
│   │   ├── api.js                  all calls to the backend
│   │   ├── formConfig.js           courses, form fields, sample students
│   │   ├── styles.css              all styling
│   │   ├── components/             Sidebar, ResultCard
│   │   └── pages/                  Dashboard, Predict, About
│   └── package.json
├── figures/                        every chart from the notebook (for the report)
├── architecture.png
├── vercel.json                     Vercel build and routing settings
├── requirements.txt                everything for notebook + backend
└── README.md
```

## How to run it

You need **Python 3.12** and **Node.js 18+**. Open two terminals in the `DropGuard` folder.

**1. Install Python packages (once)**
```
pip install -r requirements.txt
```

**2. Start the backend** (terminal 1)
```
cd backend
python app.py
```
The API runs at http://localhost:5000. Check it: open http://localhost:5000/health

**3. Start the frontend** (terminal 2)
```
cd frontend
npm install
npm run dev
```
Open http://localhost:5173 in the browser.

**4. (Optional) Re-run the notebook**
```
cd notebooks
jupyter notebook final_ml_project.ipynb
```
"Run All" takes about 10 minutes and re-creates `models/model_pipeline.joblib`,
`models/model_info.json`, `architecture.png` and everything in `figures/`.
Restart the backend afterwards so it loads the new file.

## API

| Method | Path | What it does |
|---|---|---|
| GET | `/health` | Confirms the server is up and the model is loaded |
| GET | `/model-info` | Model name, version, metrics, comparison table |
| POST | `/predict` | Returns the prediction for one student |

**Example request**
```
curl -X POST http://localhost:5000/predict -H "Content-Type: application/json" -d "{\"course\": 9147, \"daytime_attendance\": 1, \"age\": 21, \"admission_grade\": 118, \"previous_grade\": 120, \"scholarship\": 0, \"tuition_paid\": 0, \"debtor\": 1, \"sem1_enrolled\": 6, \"sem1_approved\": 2, \"sem1_grade\": 10.5, \"sem2_enrolled\": 6, \"sem2_approved\": 1, \"sem2_grade\": 10}"
```

**Response**
```json
{
  "prediction": "Dropout",
  "dropout_probability": 0.958,
  "confidence": 0.958,
  "risk_level": "High",
  "model_version": "1.0.0"
}
```

**Input fields**

| Field | Meaning | Allowed values |
|---|---|---|
| `course` | Course code | one of the 17 codes in the dataset (see `frontend/src/formConfig.js`) |
| `daytime_attendance` | 1 = daytime, 0 = evening | 0 or 1 |
| `age` | Age at enrolment | 15 – 80 |
| `admission_grade`, `previous_grade` | Entry grades | 0 – 200 |
| `scholarship`, `tuition_paid`, `debtor` | Yes / no | 0 or 1 |
| `sem1_enrolled`, `sem1_approved`, `sem2_enrolled`, `sem2_approved` | Subjects enrolled / passed | 0 – 30, passed ≤ enrolled |
| `sem1_grade`, `sem2_grade` | Semester average grade | 0 – 20 |

Risk level: **Low** below 35%, **Medium** 35–65%, **High** 65% and above.
Invalid input returns status `400` with a list of messages, for example:
```json
{"error": "Invalid input", "details": ["age must be between 15 and 80"]}
```

## Deployment

The whole project is deployed on **Vercel** as one project: the React site and the Flask API
share the same address, and the API lives under `/api`.

| | URL |
|---|---|
| Frontend | https://dropguard-six.vercel.app |
| Backend | https://dropguard-six.vercel.app/api (try `/api/health`) |

How it works:

- `vercel.json` tells Vercel to build the React app in `frontend/` and to send every `/api/...`
  request to the Python function.
- `api/index.py` is the function. It loads the same Flask app from `backend/app.py`, so the
  deployed API and the local API are the same code.
- `api/requirements.txt` lists the packages Vercel installs for the function.
- `.vercelignore` leaves out files the website does not need (dataset, figures, notebook).
- No environment variable is needed: the deployed site calls `/api` on its own address.

To deploy again after a change, run this in the `DropGuard` folder:
```
npx vercel deploy --prod
```

## Reproducibility

- One fixed seed (`RANDOM_STATE = 42`) is used for every split, model and search.
- All paths are relative; nothing is tied to one computer.
- Package versions are pinned in `requirements.txt`. The saved model must be loaded with the
  same scikit-learn version that trained it (1.6.1).
- The test set is used once, only for the final model.

## Dataset

Realinho, V., Vieira Martins, M., Machado, J., & Baptista, L. (2021). *Predict Students' Dropout
and Academic Success* [Dataset]. UCI Machine Learning Repository. https://doi.org/10.24432/C5MC89
(https://archive.ics.uci.edu/dataset/697/predict+students+dropout+and+academic+success)

## Important note

The prediction is a statistical estimate based on past records from one institution. It is meant
to help advisors decide who to talk to first. It must never be used to make an automatic decision
about a student.
