(function (root) {
  "use strict";

  const WHITE = 0;
  const BLACK = 1;
  const PAWN = 1;
  const KNIGHT = 2;
  const BISHOP = 3;
  const ROOK = 4;
  const QUEEN = 5;
  const KING = 6;
  const EMPTY = 0;

  const F_CAPTURE = 1;
  const F_EP = 2;
  const F_CASTLE = 4;
  const F_DOUBLE = 8;
  const F_PROMO = 16;

  const MATE = 30000;
  const MATE_BOUND = 29000;
  const INF = 32000;
  const MAX_PLY = 128;const MAX_MOVES = 256;
  const MAX_QUIETS = 64;

  const KNIGHT_D = [33, 31, 18, 14, -33, -31, -18, -14];
  const KING_D = [1, -1, 16, -16, 17, 15, -17, -15];
  const BISHOP_D = [17, 15, -17, -15];
  const ROOK_D = [1, -1, 16, -16];

  const PIECE_CHARS = " pnbrqk";

  function mkMove(from, to, flags, promo) {
    return from | (to << 7) | (promo << 14) | (flags << 17);
  }
  const mFrom = (m) => m & 127;
  const mTo = (m) => (m >> 7) & 127;
  const mPromo = (m) => (m >> 14) & 7;
  const mFlags = (m) => (m >> 17) & 31;

  const sqName = (sq) => "abcdefgh"[sq & 7] + ((sq >> 4) + 1);

  function moveToUci(m) {
    if (!m) return null;
    let s = sqName(mFrom(m)) + sqName(mTo(m));
    if (mFlags(m) & F_PROMO) s += PIECE_CHARS[mPromo(m)];
    return s;
  }

  let seed = 0x9e3779b9 | 0;
  function rand32() {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    return seed | 0;
  }
  const Z_PIECE_LO = new Int32Array(16 * 128);
  const Z_PIECE_HI = new Int32Array(16 * 128);
  const Z_CASTLE_LO = new Int32Array(16);
  const Z_CASTLE_HI = new Int32Array(16);
  const Z_EP_LO = new Int32Array(128);
  const Z_EP_HI = new Int32Array(128);
  for (let i = 0; i < 16 * 128; i++) {
    Z_PIECE_LO[i] = rand32();
    Z_PIECE_HI[i] = rand32();
  }
  for (let i = 0; i < 16; i++) {
    Z_CASTLE_LO[i] = rand32();
    Z_CASTLE_HI[i] = rand32();
  }
  for (let i = 0; i < 128; i++) {
    Z_EP_LO[i] = rand32();
    Z_EP_HI[i] = rand32();
  }
  const Z_SIDE_LO = rand32();
  const Z_SIDE_HI = rand32();

  const MG_VALUE = [0, 82, 337, 365, 477, 1025, 0];
  const EG_VALUE = [0, 94, 281, 297, 512, 936, 0];
  const PHASE_INC = [0, 0, 1, 1, 2, 4, 0];
  const SEE_VALUE = [0, 100, 320, 330, 500, 950, 20000];

  const MG_PAWN = [
    0, 0, 0, 0, 0, 0, 0, 0, 98, 134, 61, 95, 68, 126, 34, -11, -6, 7, 26, 31, 65, 56, 25, -20, -14,
    13, 6, 21, 23, 12, 17, -23, -27, -2, -5, 12, 17, 6, 10, -25, -26, -4, -4, -10, 3, 3, 33, -12,
    -35, -1, -20, -23, -15, 24, 38, -22, 0, 0, 0, 0, 0, 0, 0, 0,
  ];
  const EG_PAWN = [
    0, 0, 0, 0, 0, 0, 0, 0, 178, 173, 158, 134, 147, 132, 165, 187, 94, 100, 85, 67, 56, 53, 82, 84,
    32, 24, 13, 5, -2, 4, 17, 17, 13, 9, -3, -7, -7, -8, 3, -1, 4, 7, -6, 1, 0, -5, -1, -8, 13, 8,
    8, 10, 13, 0, 2, -7, 0, 0, 0, 0, 0, 0, 0, 0,
  ];
  const MG_KNIGHT = [
    -167, -89, -34, -49, 61, -97, -15, -107, -73, -41, 72, 36, 23, 62, 7, -17, -47, 60, 37, 65, 84,
    129, 73, 44, -9, 17, 19, 53, 37, 69, 18, 22, -13, 4, 16, 13, 28, 19, 21, -8, -23, -9, 12, 10,
    19, 17, 25, -16, -29, -53, -12, -3, -1, 18, -14, -19, -105, -21, -58, -33, -17, -28, -19, -23,
  ];
  const EG_KNIGHT = [
    -58, -38, -13, -28, -31, -27, -63, -99, -25, -8, -25, -2, -9, -25, -24, -52, -24, -20, 10, 9,
    -1, -9, -19, -41, -17, 3, 22, 22, 22, 11, 8, -18, -18, -6, 16, 25, 16, 17, 4, -18, -23, -3, -1,
    15, 10, -3, -20, -22, -42, -20, -10, -5, -2, -20, -23, -44, -29, -51, -23, -15, -22, -18, -50,
    -64,
  ];
  const MG_BISHOP = [
    -29, 4, -82, -37, -25, -42, 7, -8, -26, 16, -18, -13, 30, 59, 18, -47, -16, 37, 43, 40, 35, 50,
    37, -2, -4, 5, 19, 50, 37, 37, 7, -2, -6, 13, 13, 26, 34, 12, 10, 4, 0, 15, 15, 15, 14, 27, 18,
    10, 4, 15, 16, 0, 7, 21, 33, 1, -33, -3, -14, -21, -13, -12, -39, -21,
  ];
  const EG_BISHOP = [
    -14, -21, -11, -8, -7, -9, -17, -24, -8, -4, 7, -12, -3, -13, -4, -14, 2, -8, 0, -1, -2, 6, 0,
    4, -3, 9, 12, 9, 14, 10, 3, 2, -6, 3, 13, 19, 7, 10, -3, -9, -12, -3, 8, 10, 13, 3, -7, -15,
    -14, -18, -7, -1, 4, -9, -15, -27, -23, -9, -23, -5, -9, -16, -5, -17,
  ];
  const MG_ROOK = [
    32, 42, 32, 51, 63, 9, 31, 43, 27, 32, 58, 62, 80, 67, 26, 44, -5, 19, 26, 36, 17, 45, 61, 16,
    -24, -11, 7, 26, 24, 35, -8, -20, -36, -26, -12, -1, 9, -7, 6, -23, -45, -25, -16, -17, 3, 0,
    -5, -33, -44, -16, -20, -9, -1, 11, -6, -71, -19, -13, 1, 17, 16, 7, -37, -26,
  ];
  const EG_ROOK = [
    13, 10, 18, 15, 12, 12, 8, 5, 11, 13, 13, 11, -3, 3, 8, 3, 7, 7, 7, 5, 4, -3, -5, -3, 4, 3, 13,
    1, 2, 1, -1, 2, 3, 5, 8, 4, -5, -6, -8, -11, -4, 0, -5, -1, -7, -12, -8, -16, -6, -6, 0, 2, -9,
    -9, -11, -3, -9, 2, 3, -1, -5, -13, 4, -20,
  ];
  const MG_QUEEN = [
    -28, 0, 29, 12, 59, 44, 43, 45, -24, -39, -5, 1, -16, 57, 28, 54, -13, -17, 7, 8, 29, 56, 47,
    57, -27, -27, -16, -16, -1, 17, -2, 1, -9, -26, -9, -10, -2, -4, 3, -3, -14, 2, -11, -2, -5, 2,
    14, 5, -35, -8, 11, 2, 8, 15, -3, 1, -1, -18, -9, 10, -15, -25, -31, -50,
  ];
  const EG_QUEEN = [
    -9, 22, 22, 27, 27, 19, 10, 20, -17, 20, 32, 41, 58, 25, 30, 0, -20, 6, 9, 49, 47, 35, 19, 9, 3,
    22, 24, 45, 57, 40, 57, 36, -18, 28, 19, 47, 31, 34, 39, 23, -16, -27, 15, 6, 9, 17, 10, 5, -22,
    -23, -30, -16, -16, -23, -36, -32, -33, -28, -22, -43, -5, -32, -20, -41,
  ];
  const MG_KING = [
    -65, 23, 16, -15, -56, -34, 2, 13, 29, -1, -20, -7, -8, -4, -38, -29, -9, 24, 2, -16, -20, 6,
    22, -22, -17, -20, -12, -27, -30, -25, -14, -36, -49, -1, -27, -39, -46, -44, -33, -51, -14,
    -14, -22, -46, -44, -30, -15, -27, 1, 7, -8, -64, -43, -16, 9, 8, -15, 36, 12, -54, 8, -28, 24,
    14,
  ];
  const EG_KING = [
    -74, -35, -18, -18, -11, 15, 4, -17, -12, 17, 14, 17, 17, 38, 23, 11, 10, 17, 23, 15, 20, 45,
    44, 13, -8, 22, 24, 27, 26, 33, 26, 3, -18, -4, 21, 24, 27, 23, 9, -11, -19, -3, 11, 21, 23, 16,
    7, -9, -27, -11, 4, 13, 14, 4, -5, -17, -53, -34, -21, -11, -28, -14, -24, -43,
  ];

  const MG_TABLES = [null, MG_PAWN, MG_KNIGHT, MG_BISHOP, MG_ROOK, MG_QUEEN, MG_KING];
  const EG_TABLES = [null, EG_PAWN, EG_KNIGHT, EG_BISHOP, EG_ROOK, EG_QUEEN, EG_KING];

  const PSQ_MG = new Int32Array(16 * 128);
  const PSQ_EG = new Int32Array(16 * 128);
  for (let type = 1; type <= 6; type++) {
    for (let sq = 0; sq < 128; sq++) {
      if (sq & 0x88) continue;
      const r = sq >> 4;
      const f = sq & 7;
      const wIdx = (7 - r) * 8 + f;
      const bIdx = r * 8 + f;
      PSQ_MG[type * 128 + sq] = MG_VALUE[type] + MG_TABLES[type][wIdx];
      PSQ_EG[type * 128 + sq] = EG_VALUE[type] + EG_TABLES[type][wIdx];
      PSQ_MG[(type | 8) * 128 + sq] = -(MG_VALUE[type] + MG_TABLES[type][bIdx]);
      PSQ_EG[(type | 8) * 128 + sq] = -(EG_VALUE[type] + EG_TABLES[type][bIdx]);
    }
  }

  const CASTLE_MASK = new Int32Array(128).fill(15);
  CASTLE_MASK[0x00] = 15 & ~2;
  CASTLE_MASK[0x04] = 15 & ~3;
  CASTLE_MASK[0x07] = 15 & ~1;
  CASTLE_MASK[0x70] = 15 & ~8;
  CASTLE_MASK[0x74] = 15 & ~12;
  CASTLE_MASK[0x77] = 15 & ~4;

  class Position {
    constructor() {
      this.board = new Int32Array(128);
      this.kingSq = new Int32Array(2);
      this.count = new Int32Array(16);
      this.side = WHITE;
      this.castle = 0;
      this.ep = -1;
      this.half = 0;
      this.full = 1;
      this.hashLo = 0;
      this.hashHi = 0;
      this.mg = 0;
      this.eg = 0;
      this.phase = 0;

      const n = MAX_PLY + 1024;
      this.sp = 0;
      this.uCaptured = new Int32Array(n);
      this.uCastle = new Int32Array(n);
      this.uEp = new Int32Array(n);
      this.uHalf = new Int32Array(n);
      this.uHashLo = new Int32Array(n);
      this.uHashHi = new Int32Array(n);
      this.uMg = new Int32Array(n);
      this.uEg = new Int32Array(n);
      this.uPhase = new Int32Array(n);

      this.histLo = new Int32Array(n);
      this.histHi = new Int32Array(n);
      this.histLen = 0;
      this.histBase = 0;

      this.seeGain = new Int32Array(40);
      this.seeSq = new Int32Array(40);
      this.seeP = new Int32Array(40);
    }

    addPiece(sq, p) {
      this.board[sq] = p;
      this.count[p]++;
      const i = p * 128 + sq;
      this.hashLo ^= Z_PIECE_LO[i];
      this.hashHi ^= Z_PIECE_HI[i];
      this.mg += PSQ_MG[i];
      this.eg += PSQ_EG[i];
      this.phase += PHASE_INC[p & 7];
    }

    removePiece(sq) {
      const p = this.board[sq];
      this.board[sq] = EMPTY;
      this.count[p]--;
      const i = p * 128 + sq;
      this.hashLo ^= Z_PIECE_LO[i];
      this.hashHi ^= Z_PIECE_HI[i];
      this.mg -= PSQ_MG[i];
      this.eg -= PSQ_EG[i];
      this.phase -= PHASE_INC[p & 7];
    }

    setFen(fen) {
      if (typeof fen !== "string") throw new Error("FEN must be a string");
      const parts = fen.trim().split(/\s+/);
      if (parts.length < 4) throw new Error("FEN needs at least 4 fields");
      this.board.fill(0);
      this.count.fill(0);
      this.hashLo = 0;
      this.hashHi = 0;
      this.mg = 0;
      this.eg = 0;
      this.phase = 0;
      this.sp = 0;
      this.histLen = 0;
      this.histBase = 0;

      const ranks = parts[0].split("/");
      if (ranks.length !== 8) throw new Error("FEN board must have 8 ranks");
      for (let i = 0; i < 8; i++) {
        const r = 7 - i;
        let f = 0;
        for (const ch of ranks[i]) {
          if (ch >= "1" && ch <= "8") {
            f += ch.charCodeAt(0) - 48;
            continue;
          }
          const type = PIECE_CHARS.indexOf(ch.toLowerCase());
          if (type < 1) throw new Error("Bad FEN piece: " + ch);
          if (f > 7) throw new Error("FEN rank too long");
          const color = ch === ch.toLowerCase() ? BLACK : WHITE;
          if (type === PAWN && (r === 0 || r === 7)) throw new Error("Pawn on back rank");
          this.addPiece(r * 16 + f, type | (color << 3));
          f++;
        }
        if (f !== 8) throw new Error("FEN rank " + (8 - i) + " is not 8 squares");
      }
      if (this.count[KING] !== 1 || this.count[KING | 8] !== 1)
        throw new Error("Each side needs exactly one king");
      for (let sq = 0; sq < 128; sq++) {
        if (sq & 0x88) continue;
        if (this.board[sq] === KING) this.kingSq[WHITE] = sq;
        else if (this.board[sq] === (KING | 8)) this.kingSq[BLACK] = sq;
      }

      if (parts[1] === "w") this.side = WHITE;
      else if (parts[1] === "b") this.side = BLACK;
      else throw new Error("Bad FEN side to move");

      let c = 0;
      if (parts[2] !== "-") {
        for (const ch of parts[2]) {
          const bit = "KQkq".indexOf(ch);
          if (bit < 0) throw new Error("Bad FEN castling field");
          c |= 1 << bit;
        }
      }
      const b = this.board;
      if (b[0x04] !== KING) c &= ~3;
      if (b[0x07] !== ROOK) c &= ~1;
      if (b[0x00] !== ROOK) c &= ~2;
      if (b[0x74] !== (KING | 8)) c &= ~12;
      if (b[0x77] !== (ROOK | 8)) c &= ~4;
      if (b[0x70] !== (ROOK | 8)) c &= ~8;
      this.castle = c;

      this.ep = -1;
      if (parts[3] !== "-") {
        const m = /^([a-h])([36])$/.exec(parts[3]);
        if (!m) throw new Error("Bad FEN en-passant field");
        const sq = (Number(m[2]) - 1) * 16 + (m[1].charCodeAt(0) - 97);
        const okRank = this.side === WHITE ? m[2] === "6" : m[2] === "3";
        const pawnSq = this.side === WHITE ? sq - 16 : sq + 16;
        const theirPawn = PAWN | ((this.side ^ 1) << 3);
        if (okRank && b[pawnSq] === theirPawn && b[sq] === EMPTY) this.ep = sq;
      }

      this.half = parts[4] !== undefined ? Math.max(0, parseInt(parts[4], 10) || 0) : 0;
      this.full = parts[5] !== undefined ? Math.max(1, parseInt(parts[5], 10) || 1) : 1;

      this.hashLo ^= Z_CASTLE_LO[this.castle];
      this.hashHi ^= Z_CASTLE_HI[this.castle];
      if (this.ep !== -1) {
        this.hashLo ^= Z_EP_LO[this.ep];
        this.hashHi ^= Z_EP_HI[this.ep];
      }
      if (this.side === BLACK) {
        this.hashLo ^= Z_SIDE_LO;
        this.hashHi ^= Z_SIDE_HI;
      }

      if (this.attacked(this.kingSq[this.side ^ 1], this.side))
        throw new Error("Side not to move is in check");
      this.histLo[0] = this.hashLo;
      this.histHi[0] = this.hashHi;
      this.histLen = 1;
    }

    setGameHistory(prior) {
      const k = Math.min(prior.length, 200);
      let n = 0;
      for (let i = prior.length - k; i < prior.length; i++) {
        this.histLo[n] = prior[i][0];
        this.histHi[n] = prior[i][1];
        n++;
        this.histLo[n] = 0;
        this.histHi[n] = 0;
        n++;
      }
      this.histLo[n] = this.hashLo;
      this.histHi[n] = this.hashHi;
      this.histLen = n + 1;
      this.histBase = n;
    }

    reversibleKey() {
      let s = this.castle + ":";
      for (let p = 1; p < 16; p++) s += this.count[p] + ",";
      for (let sq = 0; sq < 128; sq++) {
        if (sq & 0x88) continue;
        if ((this.board[sq] & 7) === PAWN) s += sq + "" + (this.board[sq] >> 3) + ";";
      }
      return s;
    }

    attacked(sq, by) {
      const b = this.board;
      const c8 = by << 3;
      let s;
      if (by === WHITE) {
        s = sq - 15;
        if (!(s & 0x88) && b[s] === PAWN) return true;
        s = sq - 17;
        if (!(s & 0x88) && b[s] === PAWN) return true;
      } else {
        s = sq + 15;
        if (!(s & 0x88) && b[s] === (PAWN | 8)) return true;
        s = sq + 17;
        if (!(s & 0x88) && b[s] === (PAWN | 8)) return true;
      }
      const knight = KNIGHT | c8;
      for (let i = 0; i < 8; i++) {
        s = sq + KNIGHT_D[i];
        if (!(s & 0x88) && b[s] === knight) return true;
      }
      const king = KING | c8;
      for (let i = 0; i < 8; i++) {
        s = sq + KING_D[i];
        if (!(s & 0x88) && b[s] === king) return true;
      }
      const bishop = BISHOP | c8;
      const rook = ROOK | c8;
      const queen = QUEEN | c8;
      for (let i = 0; i < 4; i++) {
        const d = BISHOP_D[i];
        s = sq + d;
        while (!(s & 0x88)) {
          const p = b[s];
          if (p) {
            if (p === bishop || p === queen) return true;
            break;
          }
          s += d;
        }
      }
      for (let i = 0; i < 4; i++) {
        const d = ROOK_D[i];
        s = sq + d;
        while (!(s & 0x88)) {
          const p = b[s];
          if (p) {
            if (p === rook || p === queen) return true;
            break;
          }
          s += d;
        }
      }
      return false;
    }

    leastAttacker(sq, side) {
      const b = this.board;
      const c8 = side << 3;
      let s;
      if (side === WHITE) {
        s = sq - 15;
        if (!(s & 0x88) && b[s] === PAWN) return s;
        s = sq - 17;
        if (!(s & 0x88) && b[s] === PAWN) return s;
      } else {
        s = sq + 15;
        if (!(s & 0x88) && b[s] === (PAWN | 8)) return s;
        s = sq + 17;
        if (!(s & 0x88) && b[s] === (PAWN | 8)) return s;
      }
      const knight = KNIGHT | c8;
      for (let i = 0; i < 8; i++) {
        s = sq + KNIGHT_D[i];
        if (!(s & 0x88) && b[s] === knight) return s;
      }
      const bishop = BISHOP | c8;
      const rook = ROOK | c8;
      const queen = QUEEN | c8;
      let queenSq = -1;
      for (let i = 0; i < 4; i++) {
        const d = BISHOP_D[i];
        s = sq + d;
        while (!(s & 0x88)) {
          const p = b[s];
          if (p) {
            if (p === bishop) return s;
            if (p === queen) queenSq = s;
            break;
          }
          s += d;
        }
      }
      for (let i = 0; i < 4; i++) {
        const d = ROOK_D[i];
        s = sq + d;
        while (!(s & 0x88)) {
          const p = b[s];
          if (p) {
            if (p === rook) return s;
            if (p === queen) queenSq = s;
            break;
          }
          s += d;
        }
      }
      if (queenSq >= 0) return queenSq;
      const king = KING | c8;
      for (let i = 0; i < 8; i++) {
        s = sq + KING_D[i];
        if (!(s & 0x88) && b[s] === king) return s;
      }
      return -1;
    }

    see(m) {
      const b = this.board;
      const from = mFrom(m);
      const to = mTo(m);
      const fl = mFlags(m);
      const gain = this.seeGain;
      const saveSq = this.seeSq;
      const saveP = this.seeP;
      let ns = 0;
      const us = b[from] >> 3;
      gain[0] = fl & F_EP ? SEE_VALUE[PAWN] : SEE_VALUE[b[to] & 7];
      let aVal = SEE_VALUE[b[from] & 7];
      if (fl & F_PROMO) {
        gain[0] += SEE_VALUE[mPromo(m)] - SEE_VALUE[PAWN];
        aVal = SEE_VALUE[mPromo(m)];
      }
      saveSq[ns] = from;
      saveP[ns++] = b[from];
      b[from] = EMPTY;
      if (fl & F_EP) {
        const cs = us === WHITE ? to - 16 : to + 16;
        saveSq[ns] = cs;
        saveP[ns++] = b[cs];
        b[cs] = EMPTY;
      }
      let side = us ^ 1;
      let d = 0;
      for (;;) {
        d++;
        gain[d] = aVal - gain[d - 1];
        if (Math.max(-gain[d - 1], gain[d]) < 0 || d >= 32) break;
        const s = this.leastAttacker(to, side);
        if (s < 0) break;
        aVal = SEE_VALUE[b[s] & 7];
        saveSq[ns] = s;
        saveP[ns++] = b[s];
        b[s] = EMPTY;
        side ^= 1;
      }
      while (--d) gain[d - 1] = -Math.max(-gain[d - 1], gain[d]);
      while (ns) {
        ns--;
        b[saveSq[ns]] = saveP[ns];
      }
      return gain[0];
    }

    inCheck() {
      return this.attacked(this.kingSq[this.side], this.side ^ 1);
    }

    generate(buf, off, capturesOnly) {
      const b = this.board;
      const us = this.side;
      const them = us ^ 1;
      let n = off;
      for (let from = 0; from < 128; from++) {
        if (from & 0x88) {
          from += 7;
          continue;
        }
        const p = b[from];
        if (!p || p >> 3 !== us) continue;
        const type = p & 7;

        if (type === PAWN) {
          const dir = us === WHITE ? 16 : -16;
          const rank = from >> 4;
          const promoRank = us === WHITE ? 6 : 1;
          const startRank = us === WHITE ? 1 : 6;
          const one = from + dir;
          if (!(one & 0x88) && b[one] === EMPTY) {
            if (rank === promoRank) {
              buf[n++] = mkMove(from, one, F_PROMO, QUEEN);
              if (!capturesOnly) {
                buf[n++] = mkMove(from, one, F_PROMO, KNIGHT);
                buf[n++] = mkMove(from, one, F_PROMO, ROOK);
                buf[n++] = mkMove(from, one, F_PROMO, BISHOP);
              }
            } else if (!capturesOnly) {
              buf[n++] = mkMove(from, one, 0, 0);
              const two = one + dir;
              if (rank === startRank && b[two] === EMPTY) buf[n++] = mkMove(from, two, F_DOUBLE, 0);
            }
          }
          for (let k = 0; k < 2; k++) {
            const to = from + dir + (k === 0 ? -1 : 1);
            if (to & 0x88) continue;
            const t = b[to];
            if (t && t >> 3 === them) {
              if (rank === promoRank) {
                buf[n++] = mkMove(from, to, F_CAPTURE | F_PROMO, QUEEN);
                buf[n++] = mkMove(from, to, F_CAPTURE | F_PROMO, KNIGHT);
                buf[n++] = mkMove(from, to, F_CAPTURE | F_PROMO, ROOK);
                buf[n++] = mkMove(from, to, F_CAPTURE | F_PROMO, BISHOP);
              } else {
                buf[n++] = mkMove(from, to, F_CAPTURE, 0);
              }
            } else if (to === this.ep) {
              buf[n++] = mkMove(from, to, F_CAPTURE | F_EP, 0);
            }
          }
          continue;
        }

        if (type === KNIGHT || type === KING) {
          const D = type === KNIGHT ? KNIGHT_D : KING_D;
          for (let i = 0; i < 8; i++) {
            const to = from + D[i];
            if (to & 0x88) continue;
            const t = b[to];
            if (!t) {
              if (!capturesOnly) buf[n++] = mkMove(from, to, 0, 0);
            } else if (t >> 3 === them) {
              buf[n++] = mkMove(from, to, F_CAPTURE, 0);
            }
          }
          if (type === KING && !capturesOnly) n = this.genCastles(buf, n);
          continue;
        }

        const dirs = type === BISHOP ? BISHOP_D : type === ROOK ? ROOK_D : KING_D;
        for (let i = 0; i < dirs.length; i++) {
          const d = dirs[i];
          let to = from + d;
          while (!(to & 0x88)) {
            const t = b[to];
            if (!t) {
              if (!capturesOnly) buf[n++] = mkMove(from, to, 0, 0);
            } else {
              if (t >> 3 === them) buf[n++] = mkMove(from, to, F_CAPTURE, 0);
              break;
            }
            to += d;
          }
        }
      }
      return n;
    }

    genCastles(buf, n) {
      const b = this.board;
      const us = this.side;
      const them = us ^ 1;
      const base = us === WHITE ? 0 : 0x70;
      const kBit = us === WHITE ? 1 : 4;
      const qBit = us === WHITE ? 2 : 8;
      if (this.kingSq[us] !== base + 4) return n;
      if (
        this.castle & kBit &&
        b[base + 5] === EMPTY &&
        b[base + 6] === EMPTY &&
        !this.attacked(base + 4, them) &&
        !this.attacked(base + 5, them) &&
        !this.attacked(base + 6, them)
      )
        buf[n++] = mkMove(base + 4, base + 6, F_CASTLE, 0);
      if (
        this.castle & qBit &&
        b[base + 3] === EMPTY &&
        b[base + 2] === EMPTY &&
        b[base + 1] === EMPTY &&
        !this.attacked(base + 4, them) &&
        !this.attacked(base + 3, them) &&
        !this.attacked(base + 2, them)
      )
        buf[n++] = mkMove(base + 4, base + 2, F_CASTLE, 0);
      return n;
    }

    make(m) {
      const b = this.board;
      const from = mFrom(m);
      const to = mTo(m);
      const fl = mFlags(m);
      const us = this.side;
      const p = b[from];
      const sp = this.sp++;
      this.uCastle[sp] = this.castle;
      this.uEp[sp] = this.ep;
      this.uHalf[sp] = this.half;
      this.uHashLo[sp] = this.hashLo;
      this.uHashHi[sp] = this.hashHi;
      this.uMg[sp] = this.mg;
      this.uEg[sp] = this.eg;
      this.uPhase[sp] = this.phase;

      if (this.ep !== -1) {
        this.hashLo ^= Z_EP_LO[this.ep];
        this.hashHi ^= Z_EP_HI[this.ep];
      }

      let captured = EMPTY;
      if (fl & F_EP) {
        const capSq = us === WHITE ? to - 16 : to + 16;
        captured = b[capSq];
        this.removePiece(capSq);
      } else if (fl & F_CAPTURE) {
        captured = b[to];
        this.removePiece(to);
      }
      this.uCaptured[sp] = captured;

      this.removePiece(from);
      this.addPiece(to, fl & F_PROMO ? mPromo(m) | (us << 3) : p);

      if (fl & F_CASTLE) {
        if (to > from) {
          this.removePiece(from + 3);
          this.addPiece(from + 1, ROOK | (us << 3));
        } else {
          this.removePiece(from - 4);
          this.addPiece(from - 1, ROOK | (us << 3));
        }
      }
      if ((p & 7) === KING) this.kingSq[us] = to;

      this.hashLo ^= Z_CASTLE_LO[this.castle];
      this.hashHi ^= Z_CASTLE_HI[this.castle];
      this.castle &= CASTLE_MASK[from] & CASTLE_MASK[to];
      this.hashLo ^= Z_CASTLE_LO[this.castle];
      this.hashHi ^= Z_CASTLE_HI[this.castle];

      this.ep = fl & F_DOUBLE ? (from + to) >> 1 : -1;
      if (this.ep !== -1) {
        this.hashLo ^= Z_EP_LO[this.ep];
        this.hashHi ^= Z_EP_HI[this.ep];
      }

      this.half = (p & 7) === PAWN || captured ? 0 : this.half + 1;
      this.side = us ^ 1;
      this.hashLo ^= Z_SIDE_LO;
      this.hashHi ^= Z_SIDE_HI;

      this.histLo[this.histLen] = this.hashLo;
      this.histHi[this.histLen] = this.hashHi;
      this.histLen++;

      if (this.attacked(this.kingSq[us], us ^ 1)) {
        this.unmake(m);
        return false;
      }
      return true;
    }

    unmake(m) {
      const b = this.board;
      const from = mFrom(m);
      const to = mTo(m);
      const fl = mFlags(m);
      const us = this.side ^ 1;
      const sp = --this.sp;
      const captured = this.uCaptured[sp];
      const moved = b[to];
      this.side = us;
      this.histLen--;

      let original = moved;
      if (fl & F_PROMO) {
        original = PAWN | (us << 3);
        this.count[moved]--;
        this.count[original]++;
      }
      b[from] = original;
      b[to] = EMPTY;
      if (fl & F_EP) {
        b[us === WHITE ? to - 16 : to + 16] = captured;
      } else if (fl & F_CAPTURE) {
        b[to] = captured;
      }
      if (captured) this.count[captured]++;

      if (fl & F_CASTLE) {
        if (to > from) {
          b[from + 3] = b[from + 1];
          b[from + 1] = EMPTY;
        } else {
          b[from - 4] = b[from - 1];
          b[from - 1] = EMPTY;
        }
      }
      if ((original & 7) === KING) this.kingSq[us] = from;

      this.castle = this.uCastle[sp];
      this.ep = this.uEp[sp];
      this.half = this.uHalf[sp];
      this.hashLo = this.uHashLo[sp];
      this.hashHi = this.uHashHi[sp];
      this.mg = this.uMg[sp];
      this.eg = this.uEg[sp];
      this.phase = this.uPhase[sp];
    }

    makeNull() {
      const sp = this.sp++;
      this.uEp[sp] = this.ep;
      this.uHalf[sp] = this.half;
      this.uHashLo[sp] = this.hashLo;
      this.uHashHi[sp] = this.hashHi;
      if (this.ep !== -1) {
        this.hashLo ^= Z_EP_LO[this.ep];
        this.hashHi ^= Z_EP_HI[this.ep];
      }
      this.ep = -1;
      this.half++;
      this.side ^= 1;
      this.hashLo ^= Z_SIDE_LO;
      this.hashHi ^= Z_SIDE_HI;
      this.histLo[this.histLen] = this.hashLo;
      this.histHi[this.histLen] = this.hashHi;
      this.histLen++;
    }

    unmakeNull() {
      const sp = --this.sp;
      this.side ^= 1;
      this.histLen--;
      this.ep = this.uEp[sp];
      this.half = this.uHalf[sp];
      this.hashLo = this.uHashLo[sp];
      this.hashHi = this.uHashHi[sp];
    }

    isRepetition() {
      const lo = this.hashLo;
      const hi = this.hashHi;
      const stop = Math.max(0, this.histLen - 1 - this.half - this.histBase);
      for (let i = this.histLen - 3; i >= stop; i -= 2) {
        if (this.histLo[i] === lo && this.histHi[i] === hi) return true;
      }
      return false;
    }

    insufficientMaterial() {
      const c = this.count;
      if (c[PAWN] || c[PAWN | 8] || c[ROOK] || c[ROOK | 8] || c[QUEEN] || c[QUEEN | 8])
        return false;
      return c[KNIGHT] + c[BISHOP] + c[KNIGHT | 8] + c[BISHOP | 8] <= 1;
    }

    hasNonPawn(side) {
      const c8 = side << 3;
      const c = this.count;
      return c[KNIGHT | c8] + c[BISHOP | c8] + c[ROOK | c8] + c[QUEEN | c8] > 0;
    }

    legalMoves() {
      const buf = new Int32Array(MAX_MOVES);
      const n = this.generate(buf, 0, false);
      const out = [];
      for (let i = 0; i < n; i++) {
        if (this.make(buf[i])) {
          this.unmake(buf[i]);
          out.push(buf[i]);
        }
      }
      return out;
    }
  }

  const PASSED_MG = [0, 0, 5, 10, 20, 35, 55, 0];
  const PASSED_EG = [0, 5, 10, 20, 35, 60, 90, 0];

  const evalPawnFiles = [new Int32Array(8), new Int32Array(8)];
  const evalBlackMaxRank = new Int32Array(8);
  const evalWhiteMinRank = new Int32Array(8);

  function centerDistance(sq) {
    const f = sq & 7;
    const r = sq >> 4;
    return Math.max(3 - f, f - 4) + Math.max(3 - r, r - 4);
  }
  function kingDistance(a, b) {
    return Math.max(Math.abs((a & 7) - (b & 7)), Math.abs((a >> 4) - (b >> 4)));
  }

  function evaluate(pos) {
    const b = pos.board;
    let mg = pos.mg;
    let eg = pos.eg;
    const wFiles = evalPawnFiles[WHITE];
    const bFiles = evalPawnFiles[BLACK];
    wFiles.fill(0);
    bFiles.fill(0);
    evalBlackMaxRank.fill(-1);
    evalWhiteMinRank.fill(8);

    for (let sq = 0; sq < 128; sq++) {
      if (sq & 0x88) {
        sq += 7;
        continue;
      }
      const p = b[sq];
      if (p === PAWN) {
        const f = sq & 7;
        wFiles[f]++;
        if (sq >> 4 < evalWhiteMinRank[f]) evalWhiteMinRank[f] = sq >> 4;
      } else if (p === (PAWN | 8)) {
        const f = sq & 7;
        bFiles[f]++;
        if (sq >> 4 > evalBlackMaxRank[f]) evalBlackMaxRank[f] = sq >> 4;
      }
    }

    for (let sq = 0; sq < 128; sq++) {
      if (sq & 0x88) {
        sq += 7;
        continue;
      }
      const p = b[sq];
      if (!p) continue;
      const type = p & 7;
      const color = p >> 3;
      const sign = color === WHITE ? 1 : -1;
      const f = sq & 7;
      const r = sq >> 4;

      if (type === PAWN) {
        const own = color === WHITE ? wFiles : bFiles;
        if ((f === 0 || !own[f - 1]) && (f === 7 || !own[f + 1])) {
          mg -= 8 * sign;
          eg -= 10 * sign;
        }
        let passed = true;
        for (let ff = Math.max(0, f - 1); ff <= Math.min(7, f + 1); ff++) {
          if (color === WHITE ? evalBlackMaxRank[ff] > r : evalWhiteMinRank[ff] < r) {
            passed = false;
            break;
          }
        }
        if (passed) {
          const rel = color === WHITE ? r : 7 - r;
          mg += PASSED_MG[rel] * sign;
          eg += PASSED_EG[rel] * sign;
        }
        continue;
      }

      if (type === KNIGHT) {
        let mob = 0;
        for (let i = 0; i < 8; i++) {
          const to = sq + KNIGHT_D[i];
          if (!(to & 0x88) && (!b[to] || b[to] >> 3 !== color)) mob++;
        }
        mg += (mob - 4) * 3 * sign;
        eg += (mob - 4) * 3 * sign;
        continue;
      }

      if (type === BISHOP || type === ROOK || type === QUEEN) {
        const dirs = type === BISHOP ? BISHOP_D : type === ROOK ? ROOK_D : KING_D;
        let mob = 0;
        for (let i = 0; i < dirs.length; i++) {
          const d = dirs[i];
          let to = sq + d;
          while (!(to & 0x88)) {
            const t = b[to];
            if (!t) {
              mob++;
            } else {
              if (t >> 3 !== color) mob++;
              break;
            }
            to += d;
          }
        }
        if (type === BISHOP) {
          mg += (mob - 7) * 3 * sign;
          eg += (mob - 7) * 4 * sign;
        } else if (type === ROOK) {
          mg += (mob - 7) * 2 * sign;
          eg += (mob - 7) * 3 * sign;
          const own = color === WHITE ? wFiles : bFiles;
          const opp = color === WHITE ? bFiles : wFiles;
          if (!own[f]) {
            if (!opp[f]) {
              mg += 20 * sign;
              eg += 10 * sign;
            } else {
              mg += 10 * sign;
              eg += 5 * sign;
            }
          }
        } else {
          mg += (mob - 14) * sign;
          eg += (mob - 14) * 2 * sign;
        }
        continue;
      }

      if (type === KING) {
        const fwd = color === WHITE ? 16 : -16;
        const homeRank = color === WHITE ? r <= 1 : r >= 6;
        if (homeRank) {
          const pawn = PAWN | (color << 3);
          let shield = 0;
          for (let df = -1; df <= 1; df++) {
            const s1 = sq + fwd + df;
            const s2 = s1 + fwd;
            if (!(s1 & 0x88) && b[s1] === pawn) shield += 10;
            else if (!(s2 & 0x88) && b[s2] === pawn) shield += 5;
          }
          mg += shield * sign;
        }
      }
    }

    for (let f = 0; f < 8; f++) {
      if (wFiles[f] > 1) {
        mg -= 8 * (wFiles[f] - 1);
        eg -= 15 * (wFiles[f] - 1);
      }
      if (bFiles[f] > 1) {
        mg += 8 * (bFiles[f] - 1);
        eg += 15 * (bFiles[f] - 1);
      }
    }

    const c = pos.count;
    if (c[BISHOP] >= 2) {
      mg += 25;
      eg += 45;
    }
    if (c[BISHOP | 8] >= 2) {
      mg -= 25;
      eg -= 45;
    }

    const wMat = c[KNIGHT] + c[BISHOP] + c[ROOK] + c[QUEEN] + c[PAWN];
    const bMat = c[KNIGHT | 8] + c[BISHOP | 8] + c[ROOK | 8] + c[QUEEN | 8] + c[PAWN | 8];
    if (bMat === 0 && wMat > 0) {
      eg +=
        10 * centerDistance(pos.kingSq[BLACK]) +
        4 * (14 - kingDistance(pos.kingSq[WHITE], pos.kingSq[BLACK]));
    } else if (wMat === 0 && bMat > 0) {
      eg -=
        10 * centerDistance(pos.kingSq[WHITE]) +
        4 * (14 - kingDistance(pos.kingSq[WHITE], pos.kingSq[BLACK]));
    }

    const phase = Math.min(pos.phase, 24);
    let score = ((mg * phase + eg * (24 - phase)) / 24) | 0;

    if (score > 0 && !c[PAWN] && c[ROOK] + c[QUEEN] === 0 && c[KNIGHT] + c[BISHOP] <= 1)
      score >>= 3;
    else if (
      score < 0 &&
      !c[PAWN | 8] &&
      c[ROOK | 8] + c[QUEEN | 8] === 0 &&
      c[KNIGHT | 8] + c[BISHOP | 8] <= 1
    )
      score >>= 3;

    return (pos.side === WHITE ? score : -score) + 10;
  }

  const TT_BITS = 20;
  const TT_SIZE = 1 << TT_BITS;
  const TT_MASK = TT_SIZE - 1;
  const TT_EXACT = 1;
  const TT_LOWER = 2;
  const TT_UPPER = 3;

  const ALT_BUDGET_MS = 1200;

  const LMR = new Uint8Array(64 * 64);
  for (let d = 1; d < 64; d++) {
    for (let m = 1; m < 64; m++)
      LMR[d * 64 + m] = Math.floor(0.75 + (Math.log(d) * Math.log(m)) / 2.25);
  }

  const HISTORY_MAX = 16384;
  const SCORE_TT = 1 << 30;
  const SCORE_GOOD_CAPTURE = 200000000;
  const SCORE_PROMO = 190000000;
  const SCORE_KILLER1 = 150000000;
  const SCORE_KILLER2 = 140000000;
  const SCORE_COUNTER = 130000000;
  const SCORE_BAD_CAPTURE = -200000000;

  class Engine {
    constructor() {
      this.pos = new Position();
      this.ttLock = new Int32Array(TT_SIZE);
      this.ttMove = new Int32Array(TT_SIZE);
      this.ttScore = new Int32Array(TT_SIZE);
      this.ttDepth = new Int8Array(TT_SIZE);
      this.ttFlag = new Uint8Array(TT_SIZE);
      this.moveBuf = new Int32Array(MAX_PLY * MAX_MOVES);
      this.scoreBuf = new Int32Array(MAX_PLY * MAX_MOVES);
      this.quietBuf = new Int32Array(MAX_PLY * MAX_QUIETS);
      this.killers = new Int32Array(MAX_PLY * 2);
      this.history = new Int32Array(16 * 128);
      this.counter = new Int32Array(16 * 128);
      this.staticEvals = new Int32Array(MAX_PLY);
      this.movedPiece = new Int32Array(MAX_PLY);
      this.movedTo = new Int32Array(MAX_PLY);
      this.nodes = 0;
      this.deadline = 0;
      this.stopped = false;
      this.rootBest = 0;
      this.rootScore = 0;
      this.gameHistory = [];
      this.gameKey = "";
    }

    ttProbe() {
      const i = this.pos.hashLo & TT_MASK;
      return this.ttFlag[i] && this.ttLock[i] === this.pos.hashHi ? i : -1;
    }

    ttStore(depth, flag, score, move, ply) {
      const i = this.pos.hashLo & TT_MASK;
      const lock = this.pos.hashHi;
      const same = this.ttFlag[i] !== 0 && this.ttLock[i] === lock;
      if (same && this.ttDepth[i] > depth && flag !== TT_EXACT) return;
      if (score > MATE_BOUND) score += ply;
      else if (score < -MATE_BOUND) score -= ply;
      this.ttLock[i] = lock;
      this.ttMove[i] = move || (same ? this.ttMove[i] : 0);
      this.ttScore[i] = score;
      this.ttDepth[i] = Math.max(0, Math.min(127, depth));
      this.ttFlag[i] = flag;
    }

    ttScoreAt(i, ply) {
      const s = this.ttScore[i];
      if (s > MATE_BOUND) return s - ply;
      if (s < -MATE_BOUND) return s + ply;
      return s;
    }

    scoreMoves(start, end, ttMove, ply) {
      const pos = this.pos;
      const b = pos.board;
      const k0 = this.killers[ply * 2];
      const k1 = this.killers[ply * 2 + 1];
      const cm = ply > 0 ? this.counter[this.movedPiece[ply - 1] * 128 + this.movedTo[ply - 1]] : 0;
      for (let i = start; i < end; i++) {
        const m = this.moveBuf[i];
        const fl = mFlags(m);
        let s;
        if (m === ttMove) {
          s = SCORE_TT;
        } else if (fl & F_CAPTURE) {
          const victim = fl & F_EP ? PAWN : b[mTo(m)] & 7;
          const attacker = b[mFrom(m)] & 7;
          const mvvLva = SEE_VALUE[victim] * 16 - attacker;
          if (SEE_VALUE[victim] >= SEE_VALUE[attacker] || pos.see(m) >= 0)
            s = SCORE_GOOD_CAPTURE + mvvLva;
          else s = SCORE_BAD_CAPTURE + mvvLva;
        } else if (fl & F_PROMO) {
          s = mPromo(m) === QUEEN ? SCORE_PROMO : SCORE_BAD_CAPTURE - 1000;
        } else if (m === k0) {
          s = SCORE_KILLER1;
        } else if (m === k1) {
          s = SCORE_KILLER2;
        } else if (m === cm) {
          s = SCORE_COUNTER;
        } else {
          s = this.history[b[mFrom(m)] * 128 + mTo(m)];
        }
        this.scoreBuf[i] = s;
      }
    }

    pickNext(i, end) {
      let best = i;
      let bestScore = this.scoreBuf[i];
      for (let j = i + 1; j < end; j++) {
        if (this.scoreBuf[j] > bestScore) {
          bestScore = this.scoreBuf[j];
          best = j;
        }
      }
      if (best !== i) {
        const m = this.moveBuf[i];
        this.moveBuf[i] = this.moveBuf[best];
        this.moveBuf[best] = m;
        const s = this.scoreBuf[i];
        this.scoreBuf[i] = this.scoreBuf[best];
        this.scoreBuf[best] = s;
      }
      return this.moveBuf[i];
    }

    updateHistory(idx, bonus) {
      const h = this.history[idx];
      this.history[idx] = h + bonus - (((h * Math.abs(bonus)) / HISTORY_MAX) | 0);
    }

    checkTime() {
      if ((++this.nodes & 2047) === 0 && Date.now() >= this.deadline) this.stopped = true;
      return this.stopped;
    }

    qsearch(alpha, beta, ply) {
      if (this.checkTime()) return 0;
      const pos = this.pos;
      if (ply >= MAX_PLY - 1) return evaluate(pos);

      const ti = this.ttProbe();
      let ttMove = 0;
      if (ti >= 0) {
        ttMove = this.ttMove[ti];
        const s = this.ttScoreAt(ti, ply);
        const flag = this.ttFlag[ti];
        if (
          flag === TT_EXACT ||
          (flag === TT_LOWER && s >= beta) ||
          (flag === TT_UPPER && s <= alpha)
        )
          return s;
      }

      const inCheck = pos.inCheck();
      let best = -INF;
      let stand = 0;
      if (!inCheck) {
        stand = evaluate(pos);
        if (stand >= beta) return stand;
        if (stand > alpha) alpha = stand;
        best = stand;
      }
      const origAlpha = alpha;
      const start = ply * MAX_MOVES;
      const end = pos.generate(this.moveBuf, start, !inCheck);
      this.scoreMoves(start, end, inCheck ? ttMove : 0, ply);
      let legal = 0;
      let bestMove = 0;
      for (let i = start; i < end; i++) {
        const m = this.pickNext(i, end);
        const fl = mFlags(m);
        if (!inCheck) {
          if (this.scoreBuf[i] < 0 && this.scoreBuf[i] !== SCORE_TT) continue;
          if (!(fl & F_PROMO)) {
            const victim = fl & F_EP ? PAWN : pos.board[mTo(m)] & 7;
            if (stand + SEE_VALUE[victim] + 200 < alpha) continue;
          }
        }
        if (!pos.make(m)) continue;
        legal++;
        const score = -this.qsearch(-beta, -alpha, ply + 1);
        pos.unmake(m);
        if (this.stopped) return 0;
        if (score > best) {
          best = score;
          bestMove = m;
          if (score > alpha) {
            alpha = score;
            if (score >= beta) break;
          }
        }
      }
      if (inCheck && legal === 0) return -MATE + ply;
      const flag = best >= beta ? TT_LOWER : best > origAlpha ? TT_EXACT : TT_UPPER;
      this.ttStore(0, flag, best, bestMove, ply);
      return best;
    }

    search(depth, alpha, beta, ply, allowNull) {
      if (this.checkTime()) return 0;
      const pos = this.pos;
      const inCheck = pos.inCheck();
      if (inCheck) depth++;
      if (depth <= 0) return this.qsearch(alpha, beta, ply);

      const isRoot = ply === 0;
      if (!isRoot) {
        if (pos.half >= 100 || pos.isRepetition() || pos.insufficientMaterial()) return 0;
        alpha = Math.max(alpha, -MATE + ply);
        beta = Math.min(beta, MATE - ply - 1);
        if (alpha >= beta) return alpha;
      }
      if (ply >= MAX_PLY - 1) return evaluate(pos);

      const pvNode = beta - alpha > 1;
      let ttMove = 0;
      const ti = this.ttProbe();
      if (ti >= 0) {
        ttMove = this.ttMove[ti];
        if (!pvNode && this.ttDepth[ti] >= depth) {
          const s = this.ttScoreAt(ti, ply);
          const flag = this.ttFlag[ti];
          if (flag === TT_EXACT) return s;
          if (flag === TT_LOWER && s >= beta) return s;
          if (flag === TT_UPPER && s <= alpha) return s;
        }
      }

      const staticEval = inCheck ? -INF : evaluate(pos);
      this.staticEvals[ply] = staticEval;
      const improving = !inCheck && ply >= 2 && staticEval > this.staticEvals[ply - 2];

      if (!pvNode && !inCheck) {
        if (
          depth <= 6 &&
          Math.abs(beta) < MATE_BOUND &&
          staticEval - (80 * depth - (improving ? 40 : 0)) >= beta
        )
          return staticEval;

        if (depth <= 2 && staticEval + 250 * depth < alpha) {
          const q = this.qsearch(alpha, alpha + 1, ply);
          if (this.stopped) return 0;
          if (q <= alpha) return q;
        }

        if (allowNull && depth >= 3 && staticEval >= beta && pos.hasNonPawn(pos.side)) {
          const R = 3 + (depth >> 2) + Math.min(2, ((staticEval - beta) / 200) | 0);
          this.movedPiece[ply] = 0;
          this.movedTo[ply] = 0;
          pos.makeNull();
          const s = -this.search(depth - 1 - R, -beta, -beta + 1, ply + 1, false);
          pos.unmakeNull();
          if (this.stopped) return 0;
          if (s >= beta) return s >= MATE_BOUND ? beta : s;
        }
      }

      if (depth >= 4 && !ttMove && !inCheck) depth--;

      const start = ply * MAX_MOVES;
      const end = pos.generate(this.moveBuf, start, false);
      this.scoreMoves(start, end, ttMove, ply);

      const origAlpha = alpha;
      const qStart = ply * MAX_QUIETS;
      let quietCount = 0;
      let best = -INF;
      let bestMove = 0;
      let legal = 0;
      const lmpLimit = improving ? 3 + depth * depth : (3 + depth * depth) >> 1;
      const futile = !pvNode && !inCheck && depth <= 5 && staticEval + 100 + 90 * depth <= alpha;

      for (let i = start; i < end; i++) {
        const m = this.pickNext(i, end);
        const fl = mFlags(m);
        const quiet = !(fl & (F_CAPTURE | F_PROMO));

        if (!isRoot && best > -MATE_BOUND && !inCheck) {
          if (quiet) {
            if (!pvNode && depth <= 4 && quietCount >= lmpLimit) continue;
          } else if (
            depth <= 5 &&
            this.scoreBuf[i] < 0 &&
            this.scoreBuf[i] !== SCORE_TT &&
            pos.see(m) < -100 * depth
          ) {
            continue;
          }
        }

        const piece = pos.board[mFrom(m)];
        if (!pos.make(m)) continue;
        legal++;
        const givesCheck = pos.inCheck();

        if (quiet && futile && !givesCheck && best > -MATE_BOUND) {
          pos.unmake(m);
          continue;
        }

        if (quiet && quietCount < MAX_QUIETS) this.quietBuf[qStart + quietCount] = m;
        if (quiet) quietCount++;
        this.movedPiece[ply] = piece;
        this.movedTo[ply] = mTo(m);

        let score;
        if (legal === 1) {
          score = -this.search(depth - 1, -beta, -alpha, ply + 1, true);
        } else {
          let R = 0;
          if (depth >= 3 && quiet && legal > (pvNode ? 3 : 2)) {
            R = LMR[Math.min(depth, 63) * 64 + Math.min(legal, 63)];
            if (pvNode) R--;
            if (!improving) R++;
            if (givesCheck || inCheck) R--;
            if (this.scoreBuf[i] >= SCORE_COUNTER) R--;
            else R -= (this.history[piece * 128 + mTo(m)] / 6000) | 0;
            R = Math.max(0, Math.min(depth - 2, R));
          }
          score = -this.search(depth - 1 - R, -alpha - 1, -alpha, ply + 1, true);
          if (score > alpha && R > 0)
            score = -this.search(depth - 1, -alpha - 1, -alpha, ply + 1, true);
          if (score > alpha && score < beta)
            score = -this.search(depth - 1, -beta, -alpha, ply + 1, true);
        }
        pos.unmake(m);
        if (this.stopped) return 0;

        if (score > best) {
          best = score;
          bestMove = m;
          if (score > alpha) {
            alpha = score;
            if (isRoot) {
              this.rootBest = m;
              this.rootScore = score;
            }
            if (score >= beta) {
              if (quiet) {
                if (this.killers[ply * 2] !== m) {
                  this.killers[ply * 2 + 1] = this.killers[ply * 2];
                  this.killers[ply * 2] = m;
                }
                if (ply > 0)
                  this.counter[this.movedPiece[ply - 1] * 128 + this.movedTo[ply - 1]] = m;
                const bonus = Math.min(16 * depth * depth, 1600);
                this.updateHistory(piece * 128 + mTo(m), bonus);
                const n = Math.min(quietCount, MAX_QUIETS) - 1;
                for (let q = 0; q < n; q++) {
                  const qm = this.quietBuf[qStart + q];
                  this.updateHistory(pos.board[mFrom(qm)] * 128 + mTo(qm), -bonus);
                }
              }
              break;
            }
          }
        }
      }

      if (legal === 0) return inCheck ? -MATE + ply : 0;

      const flag = best >= beta ? TT_LOWER : best > origAlpha ? TT_EXACT : TT_UPPER;
      this.ttStore(depth, flag, best, bestMove, ply);
      return best;
    }

    principalVariation(first, maxLen) {
      const pos = this.pos;
      const pv = [];
      const made = [];
      let m = first;
      while (m && pv.length < maxLen) {
        if (!pos.legalMoves().includes(m)) break;
        pos.make(m);
        made.push(m);
        pv.push(m);
        if (pos.isRepetition()) break;
        const ti = this.ttProbe();
        m = ti >= 0 ? this.ttMove[ti] : 0;
      }
      for (let i = made.length - 1; i >= 0; i--) pos.unmake(made[i]);
      return pv;
    }

    prepareRoot(fen) {
      const pos = this.pos;
      pos.setFen(fen);
      const key = pos.reversibleKey();
      if (key !== this.gameKey) {
        this.gameKey = key;
        this.gameHistory = [];
      }
      const hist = this.gameHistory;
      const last = hist[hist.length - 1];
      const isSame = last !== undefined && last[0] === pos.hashLo && last[1] === pos.hashHi;
      pos.setGameHistory(isSame ? hist.slice(0, -1) : hist);
      if (!isSame) hist.push([pos.hashLo, pos.hashHi]);
    }

    think(fen, maxDepth, maxTimeMs, multiPv) {
      const pos = this.pos;
      this.prepareRoot(fen);
      const startedAt = Date.now();
      this.deadline = startedAt + maxTimeMs;
      this.stopped = false;
      this.nodes = 0;
      this.killers.fill(0);
      for (let i = 0; i < this.history.length; i++) this.history[i] >>= 1;

      const rootMoves = pos.legalMoves();
      if (rootMoves.length === 0) {
        return {
          bestMove: null,
          ponder: null,
          score: pos.inCheck() ? -MATE : 0,
          mate: pos.inCheck() ? 0 : null,
          depth: 0,
          nodes: 0,
          pv: [],
          timeMs: 0,
        };
      }

      let bestMove = rootMoves[0];
      let bestScore = 0;
      let completedDepth = 0;
      for (let d = 1; d <= maxDepth; d++) {
        let alpha = -INF;
        let beta = INF;
        let delta = 25;
        if (d >= 5 && Math.abs(bestScore) < MATE_BOUND) {
          alpha = bestScore - delta;
          beta = bestScore + delta;
        }
        this.rootBest = 0;
        let score = 0;
        for (;;) {
          score = this.search(d, alpha, beta, 0, true);
          if (this.stopped) break;
          if (score <= alpha) {
            beta = (alpha + beta) >> 1;
            alpha = Math.max(-INF, score - delta);
          } else if (score >= beta) {
            beta = Math.min(INF, score + delta);
          } else {
            break;
          }
          delta += delta;
          if (delta > 800) {
            alpha = -INF;
            beta = INF;
          }
        }
        if (this.stopped) {
          if (this.rootBest) {
            bestMove = this.rootBest;
            bestScore = this.rootScore;
          }
          break;
        }
        if (this.rootBest) bestMove = this.rootBest;
        bestScore = score;
        completedDepth = d;
        if (rootMoves.length === 1 && d >= 4) break;
        if (Math.abs(score) >= MATE_BOUND && MATE - Math.abs(score) <= d) break;
        if (Date.now() - startedAt > maxTimeMs * 0.5) break;
      }

      const pv = this.principalVariation(bestMove, Math.max(2, completedDepth));
      if (pv.length === 0) pv.push(bestMove);
      let mate = null;
      if (Math.abs(bestScore) >= MATE_BOUND) {
        const plies = MATE - Math.abs(bestScore);
        mate = (bestScore > 0 ? 1 : -1) * Math.ceil(plies / 2);
      }

      let alternatives = [];
      if (multiPv === true) {
        const altDepth = Math.max(4, Math.min(completedDepth, 10));
        alternatives = this.scoreRootMoves(altDepth, ALT_BUDGET_MS, bestMove, 6);
      }

      return {
        bestMove: moveToUci(bestMove),
        ponder: pv.length > 1 ? moveToUci(pv[1]) : null,
        score: bestScore,
        mate: mate,
        depth: Math.max(1, completedDepth),
        nodes: this.nodes,
        pv: pv.map(moveToUci),
        alternatives: alternatives,
        timeMs: Date.now() - startedAt,
      };
    }

    scoreRootMoves(depth, budgetMs, bestMove, minCount) {
      const pos = this.pos;
      const startedAt = Date.now();
      this.deadline = startedAt + budgetMs;
      this.stopped = false;

      const d = Math.max(1, depth | 0);
      const floor = Math.max(1, minCount | 0);
      const moves = pos.legalMoves();
      const ordered = [bestMove].filter((m) => moves.includes(m));
      for (const m of moves) if (!ordered.includes(m)) ordered.push(m);

      const out = [];
      for (const m of ordered) {
        if (out.length >= floor && (this.stopped || Date.now() >= this.deadline)) break;

        if (!pos.make(m)) continue;
        const raw = -this.search(d - 1, -INF, INF, 1, true);
        pos.unmake(m);
        if (this.stopped && out.length >= floor) break;

        const mateIn =
          Math.abs(raw) >= MATE_BOUND
            ? (raw > 0 ? 1 : -1) * Math.ceil((MATE - Math.abs(raw)) / 2)
            : null;
        out.push({ move: moveToUci(m), score: raw, depth: d, mate: mateIn });
      }

      out.sort((a, b) => b.score - a.score);
      this.stopped = false;
      return out;
    }
  }

  function perft(pos, depth) {
    if (depth === 0) return 1;
    const buf = new Int32Array(MAX_MOVES);
    const n = pos.generate(buf, 0, false);
    let total = 0;
    for (let i = 0; i < n; i++) {
      if (!pos.make(buf[i])) continue;
      total += perft(pos, depth - 1);
      pos.unmake(buf[i]);
    }
    return total;
  }

  const api = {
    Engine: Engine,
    Position: Position,
    evaluate: evaluate,
    perft: perft,
    moveToUci: moveToUci,
    MATE: MATE,
  };
  root.ChessEngine = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof self !== "undefined" ? self : globalThis);
