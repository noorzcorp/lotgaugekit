# Measurement guide

Count a defective unit once even with multiple defects. Sum rejected and incoming units over included lots in the inclusive month range before dividing. Multiply the quotient by 100 for percent or 1,000,000 for PPM. One reject in one unit plus zero in nine gives 100,000 PPM overall. No volume gives no rate. Stored lots require positive incoming units. Rejects cannot exceed volume. Negative and fractional counts are invalid.

Whole target PPM ranges from zero to one million. Allowed rejects equal floor(incoming × target / 1,000,000) using exact integer arithmetic. Excess is max(0, rejected − allowed). Compare counts before rounding. Rates display at most two decimals, so a near miss can display the target value.

Each chart scales to its own highest value. Pareto uses separately entered occurrences, ordered by descending count. Running share is cumulative count divided by all included occurrences times 100. Missing categories can bias this ranking. Scenarios hold volume fixed and subtract floor(rejected × reduction percent / 100) units. They assume a whole reduction percentage from 0 through 100.
