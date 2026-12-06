const M = require('./lib.js');
const a = require('assert');
const close = (x, y, e) => a.ok(Math.abs(x - y) < (e || 1e-9), x + ' != ' + y);
const closeMat = (A, B, e) => { a.strictEqual(A.length, B.length); A.forEach((r, i) => { a.strictEqual(r.length, B[i].length); r.forEach((x, j) => close(x, B[i][j], e)); }); };

// determinants
close(M.det2([[1, 2], [3, 4]]), -2);
close(M.det2([[5, 0], [0, 3]]), 15);
close(M.det3([[1, 2, 3], [4, 5, 6], [7, 8, 10]]), -3);
close(M.det3([[2, 0, 0], [0, 3, 0], [0, 0, 4]]), 24);
close(M.det3([[1, 2, 3], [0, 1, 4], [5, 6, 0]]), 1);

// inverses
closeMat(M.inverse2([[4, 7], [2, 6]]), [[0.6, -0.7], [-0.2, 0.4]]);
closeMat(M.multiply(M.inverse2([[4, 7], [2, 6]]), [[4, 7], [2, 6]]), [[1, 0], [0, 1]]);
const A3 = [[2, -1, 0], [-1, 2, -1], [0, -1, 2]];
closeMat(M.multiply(M.inverse3(A3), A3), [[1, 0, 0], [0, 1, 0], [0, 0, 1]], 1e-9);
a.throws(() => M.inverse2([[1, 2], [2, 4]]));
a.throws(() => M.inverse3([[1, 2, 3], [4, 5, 6], [7, 8, 9]]));

// multiplication, addition, transpose, trace
closeMat(M.multiply([[1, 2], [3, 4]], [[5, 6], [7, 8]]), [[19, 22], [43, 50]]);
closeMat(M.multiply([[1, 2, 3]], [[1], [2], [3]]), [[14]]);
closeMat(M.add([[1, 2], [3, 4]], [[10, 20], [30, 40]]), [[11, 22], [33, 44]]);
closeMat(M.transpose([[1, 2, 3], [4, 5, 6]]), [[1, 4], [2, 5], [3, 6]]);
close(M.trace([[1, 2], [3, 4]]), 5);
a.throws(() => M.multiply([[1, 2]], [[1, 2]]));

// solving systems
const s2 = M.solve2(2, 3, 1, -1, 7, 1);
close(s2.x, 2); close(s2.y, 1);
const s3 = M.solve3([[2, 1, -1], [-3, -1, 2], [-2, 1, 2]], [8, -11, -3]);
close(s3.x, 2); close(s3.y, 3); close(s3.z, -1);
a.throws(() => M.solve2(1, 2, 2, 4, 3, 6));
a.throws(() => M.solve3([[1, 1, 1], [2, 2, 2], [3, 3, 3]], [1, 2, 3]));

// validation
a.throws(() => M.det2([[1, 2, 3], [4, 5, 6]]));
a.throws(() => M.det3([[1, 2], [3, 4]]));
a.throws(() => M.det2([['a', 2], [3, 4]]));

// random: det(AB) = det A det B, A A^-1 = I, and solved systems satisfy their equations
let seed = 71;
const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
const r2 = () => Array.from({ length: 2 }, () => Array.from({ length: 2 }, () => Math.round((rnd() - 0.5) * 20)));
const r3 = () => Array.from({ length: 3 }, () => Array.from({ length: 3 }, () => Math.round((rnd() - 0.5) * 10)));
for (let i = 0; i < 500; i++) {
  const A = r2(), B = r2();
  close(M.det2(M.multiply(A, B)), M.det2(A) * M.det2(B), 1e-9);
  close(M.det2(M.transpose(A)), M.det2(A), 1e-12);
  close(M.trace(A), A[0][0] + A[1][1]);
  if (Math.abs(M.det2(A)) > 1e-9) {
    closeMat(M.multiply(A, M.inverse2(A)), [[1, 0], [0, 1]], 1e-9);
    // a 2x2 system built from a known answer comes back with that answer
    const x = (rnd() - 0.5) * 20, y = (rnd() - 0.5) * 20;
    const e = A[0][0] * x + A[0][1] * y, f = A[1][0] * x + A[1][1] * y;
    const s = M.solve2(A[0][0], A[0][1], A[1][0], A[1][1], e, f);
    close(s.x, x, 1e-9); close(s.y, y, 1e-9);
  }
  const C = r3();
  if (Math.abs(M.det3(C)) > 1e-9) {
    closeMat(M.multiply(C, M.inverse3(C)), [[1, 0, 0], [0, 1, 0], [0, 0, 1]], 1e-9);
    const x = (rnd() - 0.5) * 10, y = (rnd() - 0.5) * 10, z = (rnd() - 0.5) * 10;
    const b = C.map(row => row[0] * x + row[1] * y + row[2] * z);
    const s = M.solve3(C, b);
    close(s.x, x, 1e-8); close(s.y, y, 1e-8); close(s.z, z, 1e-8);
  }
}
console.log('matrix tests passed (500 random cases)');
