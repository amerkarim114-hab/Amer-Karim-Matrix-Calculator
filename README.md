<!-- ak-author -->
<p align="center">
  <a href="https://eng-amer-karim.vercel.app"><img src="author.png" width="88" height="88" alt="Eng. Amer Karim"></a><br>
  <a href="https://eng-amer-karim.vercel.app"><b>Eng. Amer Karim</b> — Senior 2027 · One Day or Day One</a>
</p>

---

# Amer Karim Matrix Calculator

Matrices for secondary-school maths and engineering: determinants and inverses for 2x2 and 3x3, multiplying and transposing, and solving systems of equations with Cramer's rule.

## What it does

- **2x2 matrices:** the determinant, the inverse, and the trace, with a plain message when the determinant is zero and no inverse exists.
- **3x3 matrices:** the determinant by cofactor expansion and the inverse by the adjugate over the determinant.
- **Solving systems:** Cramer's rule for two equations in two unknowns, and for three equations in three unknowns using the same 3x3 matrix from the section above, with a substitution check of the answer.
- **Multiplying:** the product of two 2x2 matrices, plus the determinants of each and of the product, so det(AB) = det(A) det(B) is visible.

## Files

| File | Purpose |
|---|---|
| `index.html` | the English interface (left to right) |
| `lib.js` | the maths: determinants, inverses, multiply, add, transpose, Cramer |
| `test.js` | Node tests: known values plus 500 random cases |

## Tests

```
node test.js
```

Checks known determinants, the inverse of a 2x2 matrix and that it multiplies back to the identity, a 3x3 inverse, singular matrices being refused, matrix products, the transpose, the trace, two systems solved exactly, and the validation errors. Then 500 random cases check det(AB) = det(A) det(B), det(A transpose) = det(A), that A times its inverse is the identity for both sizes, and that a system built from a known answer returns that answer.

## Live

https://amerkarim114-hab.github.io/Amer-Karim-Matrix-Calculator/

## Author

Amer Karim. Unofficial student tool.
