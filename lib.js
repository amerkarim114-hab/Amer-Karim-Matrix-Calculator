// Amer Karim Matrix Calculator (no DOM, 2x2 and 3x3)
(function (root) {
  'use strict';

  function num(v, name) {
    if (v === null || v === undefined || (typeof v === 'string' && v.trim() === '')) throw new Error('Value ' + name + ' is required');
    var n = Number(v);
    if (!isFinite(n)) throw new Error('Value ' + name + ' must be a finite number');
    return n;
  }
  function matrix(m, rows, cols, name) {
    if (!Array.isArray(m) || m.length !== rows) throw new Error('Matrix ' + name + ' must have dimensions ' + rows + '×' + cols);
    return m.map(function (row, i) {
      if (!Array.isArray(row) || row.length !== cols) throw new Error('Matrix ' + name + ' must have dimensions ' + rows + '×' + cols);
      return row.map(function (x, j) { return num(x, name + (i + 1) + (j + 1)); });
    });
  }
  function mat2(m, name) { return matrix(m, 2, 2, name); }
  function mat3(m, name) { return matrix(m, 3, 3, name); }

  function det2(m) {
    m = mat2(m, 'A');
    return m[0][0] * m[1][1] - m[0][1] * m[1][0];
  }
  function det3(m) {
    m = mat3(m, 'A');
    return m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1])
      - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0])
      + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
  }

  function inverse2(m) {
    m = mat2(m, 'A');
    var d = det2(m);
    if (Math.abs(d) < 1e-12) throw new Error('The determinant is zero; no inverse exists');
    return [[m[1][1] / d, -m[0][1] / d], [-m[1][0] / d, m[0][0] / d]];
  }

  function inverse3(m) {
    m = mat3(m, 'A');
    var d = det3(m);
    if (Math.abs(d) < 1e-12) throw new Error('The determinant is zero; no inverse exists');
    var c = [
      [m[1][1] * m[2][2] - m[1][2] * m[2][1], -(m[0][1] * m[2][2] - m[0][2] * m[2][1]), m[0][1] * m[1][2] - m[0][2] * m[1][1]],
      [-(m[1][0] * m[2][2] - m[1][2] * m[2][0]), m[0][0] * m[2][2] - m[0][2] * m[2][0], -(m[0][0] * m[1][2] - m[0][2] * m[1][0])],
      [m[1][0] * m[2][1] - m[1][1] * m[2][0], -(m[0][0] * m[2][1] - m[0][1] * m[2][0]), m[0][0] * m[1][1] - m[0][1] * m[1][0]]
    ];
    return c.map(function (row) { return row.map(function (x) { return x / d; }); });
  }

  function multiply(A, B) {
    if (!Array.isArray(A) || !Array.isArray(B) || !A.length || !B.length) throw new Error('Two matrices are required');
    var rows = A.length, inner = A[0].length, cols = B[0].length;
    if (B.length !== inner) throw new Error('The first matrix column count must match the second matrix row count');
    var out = [];
    for (var i = 0; i < rows; i++) {
      out.push([]);
      for (var j = 0; j < cols; j++) {
        var s = 0;
        for (var k = 0; k < inner; k++) s += num(A[i][k], 'A') * num(B[k][j], 'B');
        out[i].push(s);
      }
    }
    return out;
  }

  function add(A, B) {
    if (A.length !== B.length || A[0].length !== B[0].length) throw new Error('Matrices must have the same dimensions');
    return A.map(function (row, i) { return row.map(function (x, j) { return num(x, 'A') + num(B[i][j], 'B'); }); });
  }

  function transpose(A) {
    return A[0].map(function (_, j) { return A.map(function (row) { return num(row[j], 'A'); }); });
  }

  function trace(A) {
    if (A.length !== A[0].length) throw new Error('Trace requires a square matrix');
    return A.reduce(function (s, row, i) { return s + num(row[i], 'A'); }, 0);
  }

  // Cramer's rule for two equations: a x + b y = e, c x + d y = f
  function solve2(a, b, c, d, e, f) {
    a = num(a, 'a'); b = num(b, 'b'); c = num(c, 'c'); d = num(d, 'd'); e = num(e, 'e'); f = num(f, 'f');
    var det = a * d - b * c;
    if (Math.abs(det) < 1e-12) throw new Error('The determinant is zero; no unique solution exists');
    return { x: (e * d - b * f) / det, y: (a * f - e * c) / det, det: det };
  }

  // Cramer's rule for three equations
  function solve3(A, b) {
    A = mat3(A, 'A');
    if (!Array.isArray(b) || b.length !== 3) throw new Error('Three right-hand side values are required');
    var d = det3(A);
    if (Math.abs(d) < 1e-12) throw new Error('The determinant is zero; no unique solution exists');
    var out = {};
    ['x', 'y', 'z'].forEach(function (name, col) {
      var m = A.map(function (row, i) {
        return row.map(function (v, j) { return j === col ? num(b[i], 'b') : v; });
      });
      out[name] = det3(m) / d;
    });
    out.det = d;
    return out;
  }

  var api = {
    det2: det2, det3: det3, inverse2: inverse2, inverse3: inverse3, multiply: multiply,
    add: add, transpose: transpose, trace: trace, solve2: solve2, solve3: solve3
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.MatrixCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
