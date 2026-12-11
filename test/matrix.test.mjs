import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const M = require("../lib.js");
const close = (got, want, tol, label) =>
  assert.ok(Math.abs(got - want) <= tol, `${label}: got ${got}, expected ${want}`);

test("determinants", () => {
  close(M.det2([[1, 2], [3, 4]]), -2, 1e-12, "2x2");
  close(M.det2([[4, 7], [2, 6]]), 10, 1e-12, "2x2 second");
  close(M.det3([[6, 1, 1], [4, -2, 5], [2, 8, 7]]), -306, 1e-9, "3x3");
  close(M.det3([[1, 0, 0], [0, 1, 0], [0, 0, 1]]), 1, 1e-12, "identity");
});

test("2x2 inverse and the identity it must satisfy", () => {
  const inv = M.inverse2([[4, 7], [2, 6]]);
  close(inv[0][0], 0.6, 1e-12, "a");
  close(inv[0][1], -0.7, 1e-12, "b");
  close(inv[1][0], -0.2, 1e-12, "c");
  close(inv[1][1], 0.4, 1e-12, "d");
  const I = M.multiply([[4, 7], [2, 6]], inv);
  close(I[0][0], 1, 1e-12, "top left");
  close(I[0][1], 0, 1e-12, "top right");
  close(I[1][0], 0, 1e-12, "bottom left");
  close(I[1][1], 1, 1e-12, "bottom right");
});

test("3x3 inverse times the original is the identity", () => {
  const cases = [
    [[1, 2, 3], [0, 1, 4], [5, 6, 0]],
    [[2, -1, 0], [-1, 2, -1], [0, -1, 2]],
    [[6, 1, 1], [4, -2, 5], [2, 8, 7]],
  ];
  for (const A of cases) {
    const inv = M.inverse3(A);
    const I = M.multiply(A, inv);
    for (let i = 0; i < 3; i += 1) {
      for (let j = 0; j < 3; j += 1) {
        close(I[i][j], i === j ? 1 : 0, 1e-9, `A A^-1 at ${i},${j} for ${JSON.stringify(A)}`);
      }
    }
    const J = M.multiply(inv, A);
    for (let i = 0; i < 3; i += 1) {
      for (let j = 0; j < 3; j += 1) {
        close(J[i][j], i === j ? 1 : 0, 1e-9, `A^-1 A at ${i},${j}`);
      }
    }
  }
});

test("a singular matrix has no inverse and the tool says so", () => {
  assert.throws(() => M.inverse2([[1, 2], [2, 4]]), /المحدد صفر/);
  assert.throws(() => M.inverse3([[1, 2, 3], [2, 4, 6], [1, 1, 1]]), /المحدد صفر/);
});

test("multiplication, including non-square shapes", () => {
  assert.deepEqual(M.multiply([[1, 2], [3, 4]], [[5, 6], [7, 8]]), [[19, 22], [43, 50]]);
  assert.deepEqual(M.multiply([[1, 2, 3]], [[1], [1], [1]]), [[6]]);
  assert.deepEqual(M.multiply([[1], [2]], [[3, 4]]), [[3, 4], [6, 8]]);
  assert.throws(() => M.multiply([[1, 2]], [[1, 2]]), /أعمدة/);
});

test("addition, transpose and trace", () => {
  assert.deepEqual(M.add([[1, 2], [3, 4]], [[5, 6], [7, 8]]), [[6, 8], [10, 12]]);
  assert.deepEqual(M.transpose([[1, 2, 3], [4, 5, 6]]), [[1, 4], [2, 5], [3, 6]]);
  assert.equal(M.trace([[1, 2], [3, 4]]), 5);
  assert.throws(() => M.add([[1, 2]], [[1], [2]]), /نفس الأبعاد/);
  assert.throws(() => M.trace([[1, 2, 3], [4, 5, 6]]), /مربعة/);
});

test("Cramer's rule for two and three unknowns", () => {
  const two = M.solve2(2, 1, 1, 3, 5, 10);
  close(two.x, 1, 1e-12, "x");
  close(two.y, 3, 1e-12, "y");
  close(two.det, 5, 1e-12, "det");

  const three = M.solve3([[2, 1, -1], [-3, -1, 2], [-2, 1, 2]], [8, -11, -3]);
  close(three.x, 2, 1e-9, "x");
  close(three.y, 3, 1e-9, "y");
  close(three.z, -1, 1e-9, "z");
  close(three.det, -1, 1e-9, "det");
});

test("shape and type errors are refused in Arabic", () => {
  assert.throws(() => M.det2([[1, 2, 3], [4, 5, 6]]), /2×2/);
  assert.throws(() => M.det3([[1, 2], [3, 4]]), /3×3/);
  assert.throws(() => M.det2([["a", 2], [3, 4]]), /مش رقم/);
  assert.throws(() => M.solve3([[1, 2, 3], [4, 5, 6], [7, 8, 9]], [1, 2]), /ثلاثة/);
});

test("random 3x3 matrices: determinant agrees with the cofactor expansion, inverse with the identity", () => {
  let seed = 2024;
  const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  let checked = 0;
  for (let i = 0; i < 200; i += 1) {
    const A = Array.from({ length: 3 }, () => Array.from({ length: 3 }, () => Math.round((rnd() * 20 - 10) * 10) / 10));
    const d = M.det3(A);
    const byHand =
      A[0][0] * (A[1][1] * A[2][2] - A[1][2] * A[2][1]) -
      A[0][1] * (A[1][0] * A[2][2] - A[1][2] * A[2][0]) +
      A[0][2] * (A[1][0] * A[2][1] - A[1][1] * A[2][0]);
    close(d, byHand, 1e-9, "determinant");
    if (Math.abs(d) < 1e-6) continue;
    const I = M.multiply(A, M.inverse3(A));
    for (let r = 0; r < 3; r += 1) for (let c = 0; c < 3; c += 1) close(I[r][c], r === c ? 1 : 0, 1e-7, "identity");
    checked += 1;
  }
  assert.ok(checked > 150, `checked ${checked} invertible matrices`);
});
