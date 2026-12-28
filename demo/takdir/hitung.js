// Mesin hitung numerologi Pythagoras, mengikuti cara Hans Decoz (worldnumerology.com).
(function (G) {
  const MASTER = [11, 22, 33], VOKAL = 'AEIOU';
  const nilai = h => (h.charCodeAt(0) - 65) % 9 + 1;
  const jumlahDigit = n => String(n).split('').reduce((a, b) => a + +b, 0);
  // rantai reduksi: 49 -> 13 -> 4. master=true berhenti di 11, 22, 33
  function rantai(n, master) { const r = [n]; while (n > 9 && !(master && MASTER.includes(n))) { n = jumlahDigit(n); r.push(n); } return r; }
  const red = (n, master) => rantai(n, master).at(-1);
  const satu = n => red(n, false);
  const kata = nama => nama.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().split(/[^A-Z]+/).filter(Boolean);
  // aturan Y: true = vokal
  function yVokal(w, i) {
    const v = c => c && VOKAL.includes(c), a = w[i - 1], b = w[i + 1];
    if (!a && !b) return true;
    if (!a) return !v(b);
    if (!b) return !v(a);
    return !v(a) && !v(b);
  }
  function huruf(nama, ubah = {}) {
    let n = 0;
    return kata(nama).map(w => [...w].map((h, i) => {
      const y = h === 'Y', k = y ? 'y' + n++ : null;
      const vok = y ? (k in ubah ? ubah[k] : yVokal(w, i)) : VOKAL.includes(h);
      return { h, v: nilai(h), vok, y: k };
    }));
  }
  // tiap nama direduksi sendiri dulu, baru dijumlah
  function dariHuruf(ws, saring) {
    const b = ws.map(w => ({ w: w.map(x => x.h).join(''), j: w.filter(saring).reduce((a, x) => a + x.v, 0) })).filter(x => x.j);
    if (!b.length) return { n: 0, r: [0], bagian: [] };
    b.forEach(x => { x.r = rantai(x.j, true); x.n = x.r.at(-1); });
    const t = b.reduce((a, x) => a + x.n, 0), r = b.length > 1 ? rantai(t, true) : b[0].r;
    return { n: r.at(-1), r, bagian: b, total: t };
  }
  function lahir(tgl) {
    const [y, m, d] = tgl.split('-').map(Number), B = rantai(m, true), H = rantai(d, true), T = rantai(y, true);
    const r = rantai(B.at(-1) + H.at(-1) + T.at(-1), true);
    return { y, m, d, B, H, T, bn: B.at(-1), hn: H.at(-1), tn: T.at(-1), r, n: r.at(-1) };
  }
  function umur(tgl, kini) { const [y, m, d] = tgl.split('-').map(Number); let u = kini.getFullYear() - y; if (kini.getMonth() + 1 < m || (kini.getMonth() + 1 === m && kini.getDate() < d)) u--; return u; }
  const tahunP = (tgl, th) => { const [, m, d] = tgl.split('-').map(Number), s = satu(m + d); return satu(s + th); };
  const bulanP = (tgl, th, b) => satu(tahunP(tgl, th) + b);
  const hariP = (tgl, dt) => satu(bulanP(tgl, dt.getFullYear(), dt.getMonth() + 1) + dt.getDate());
  function puncak(L) {
    const p1 = red(L.bn + L.hn, true), p2 = red(L.hn + L.tn, true), p3 = red(p1 + p2, true), p4 = red(L.bn + L.tn, true), a = 36 - satu(L.n);
    return [[p1, 0, a], [p2, a, a + 9], [p3, a + 9, a + 18], [p4, a + 18, null]].map(([n, dari, sampai]) => ({ n, dari, sampai }));
  }
  function tantangan(L) { const b = satu(L.m), h = satu(L.d), t = satu(L.y), a = Math.abs(b - h), c = Math.abs(h - t); return [a, c, Math.abs(a - c), Math.abs(b - t)]; }
  // kartu lahir (Mary K. Greer): bulan + tanggal + tahun, reduksi sampai 22 ke bawah. 22 = The Fool
  function kartuLahir(tgl) {
    const [y, m, d] = tgl.split('-').map(Number); let n = m + d + y; const r = [n];
    while (n > 22) { n = jumlahDigit(n); r.push(n); }
    const k = [n]; while (n > 9) { n = jumlahDigit(n); k.push(n); }
    return { r, k };
  }
  function bagan(nama, tgl, ubah) {
    const ws = huruf(nama, ubah), semua = ws.flat(), L = lahir(tgl), hit = Array(10).fill(0); semua.forEach(x => hit[x.v]++);
    const E = dariHuruf(ws, () => true), J = dariHuruf(ws, x => x.vok), P = dariHuruf(ws, x => !x.vok);
    const mx = Math.max(...hit), hilang = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(i => !hit[i]);
    const utang = []; [['jalan hidup', L.r], ['angka nama', E.r], ['hasrat jiwa', J.r], ['kesan luar', P.r], ['tanggal lahir', [L.d]]].forEach(([a, r]) => r.forEach(n => [13, 14, 16, 19].includes(n) && utang.push([n, a])));
    return { ws, L, E, J, P, hit, hilang, utang, kuat: [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(i => hit[i] === mx), dewasa: satu(L.n + E.n), sadar: 9 - hilang.length,
      imbang: satu(ws.reduce((a, w) => a + w[0].v, 0)), pikir: satu((ws[0] || []).reduce((a, x) => a + x.v, 0) + L.d), puncak: puncak(L), tantangan: tantangan(L), kartu: kartuLahir(tgl) };
  }
  G.Hitung = { rantai, red, satu, huruf, bagan, lahir, umur, tahunP, bulanP, hariP, puncak, tantangan, kartuLahir };
})(typeof window === 'undefined' ? module.exports : window);
