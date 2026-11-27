"""
Feature engineering for DropGuard.

This ONE function is used in two places:
  1. The notebook, when the model is trained.
  2. The Flask API, automatically, because the function is the first step
     of the saved pipeline (model_pipeline.joblib).

Keeping it in a single file guarantees that training and prediction
build the extra features in exactly the same way.
"""

import numpy as np


def add_features(df):
    """Take the raw student columns and add 5 helpful derived columns."""
    df = df.copy()

    # Share of enrolled subjects the student passed (0 to 1).
    # If the student enrolled in 0 subjects we set the rate to 0
    # instead of dividing by zero.
    df["sem1_pass_rate"] = (df["sem1_approved"] / df["sem1_enrolled"].replace(0, np.nan)).fillna(0)
    df["sem2_pass_rate"] = (df["sem2_approved"] / df["sem2_enrolled"].replace(0, np.nan)).fillna(0)

    # Total subjects passed in the first year.
    df["total_approved"] = df["sem1_approved"] + df["sem2_approved"]

    # Average grade over the two semesters (grades are on a 0-20 scale).
    df["average_grade"] = (df["sem1_grade"] + df["sem2_grade"]) / 2

    # Did the grade go up or down from semester 1 to semester 2?
    df["grade_change"] = df["sem2_grade"] - df["sem1_grade"]

    return df
