# Measurement guide

Count a defective unit once even with multiple defects. Sum rejected and incoming units over included lots in the inclusive month range before dividing. Multiply the quotient by 100 for percent or 1,000,000 for PPM. One reject in one unit plus zero in nine gives 100,000 PPM overall. No volume gives no rate. Stored lots require positive incoming units. Rejects cannot exceed volume. Negative and fractional counts are invalid.

Whole target PPM ranges from zero to one million. Allowed rejects equal floor(incoming × target / 1,000,000) using exact integer arithmetic. Excess is max(0, rejected − allowed). Compare counts before rounding. Rates display at most two decimals, so a near miss can display the target value.

## Calendar comparisons and planning

Calendar months and quarters use summed counts after filtering. January to March is Q1. The change column subtracts the preceding calendar period’s unrounded PPM from the current rate. Negative means improvement. Gaps are left blank with a dash. A partial quarter compares only its recorded lots and may have a different mix of suppliers. Orange bars exceed the overall target. Expand the row for a text verdict.

The annual rate target is baseline PPM multiplied by (100 − reduction percentage) / 100. The allowed count is the floor of forecast units × baseline rejects × (100 − reduction percentage) / (100 × baseline incoming). The budget uses integer arithmetic before division. Remaining budget subtracts actual next-year rejects, even if that makes the balance negative. The forecast must be a positive whole number no smaller than actual recorded volume, up to 5 trillion. The initial forecast uses the recorded baseline volume. A lower production volume means fewer allowable rejects at the same target rate.

Each chart scales to its own highest value. Pareto uses separately entered occurrences, ordered by descending count. Running share is cumulative count divided by all included occurrences times 100. Missing categories can bias this ranking. Scenarios hold volume fixed and subtract floor(rejected × reduction percent / 100) units. They assume a whole reduction percentage from 0 through 100.

## Comparing supplier mixes

The [supplier mix exercise](https://noorzcorp.github.io/lotgaugekit/guide/mix.html) uses 100,000 units per month. If the second supplier receives a fraction f of February volume, February PPM is 100 × (1 − f) + 1,600 × f. It equals January’s 380 PPM when f = 280 / 1,500, about 18.67%. The slider steps through whole lots of 10,000. Holding f at January’s 10% gives 250 PPM. The fixed-mix result answers a hypothetical question. Use observed counts for actual reporting. The guide and downloadable example are separate from the 1.2.0 release.
