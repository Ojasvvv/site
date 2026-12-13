// Legal destinations for the composed position, precomputed with chess.js.
const studyPositions = [
  {
    pieces: {
      f8: "br",
      h8: "bk",
      g7: "bp",
      h7: "bp",
      h6: "wn",
      d5: "wq",
      g1: "wk",
    },
    legal: {
      h6: ["f7", "g8", "g4", "f5"],
      d5: [
        "c6",
        "b7",
        "a8",
        "d6",
        "d7",
        "d8",
        "e6",
        "f7",
        "g8",
        "e5",
        "f5",
        "g5",
        "h5",
        "e4",
        "f3",
        "g2",
        "h1",
        "d4",
        "d3",
        "d2",
        "d1",
        "c4",
        "b3",
        "a2",
        "c5",
        "b5",
        "a5",
      ],
      g1: ["g2", "h2", "h1"],
    },
  },
  {
    pieces: {
      f8: "br",
      g8: "wq",
      h8: "bk",
      g7: "bp",
      h7: "bp",
      h6: "wn",
      g1: "wk",
    },
    legal: {
      f8: ["g8"],
    },
  },
  {
    pieces: {
      g8: "br",
      h8: "bk",
      g7: "bp",
      h7: "bp",
      h6: "wn",
      g1: "wk",
    },
    legal: {
      h6: ["f7", "g8", "g4", "f5"],
      g1: ["f2", "g2", "h2", "h1", "f1"],
    },
  },
  {
    pieces: {
      g8: "br",
      h8: "bk",
      f7: "wn",
      g7: "bp",
      h7: "bp",
      g1: "wk",
    },
    legal: {},
  },
];
const chessBoard = document.querySelector("#board"),
  chessStatus = document.querySelector("#chess-status");
const notation = document.querySelector("#move-line"),
  hintButton = document.querySelector("#hint");
const pieceNames = { k: "king", q: "queen", n: "knight", p: "pawn", r: "rook" };
const pieceGlyphs = { k: "♚", q: "♛", n: "♞", p: "♟", r: "♜" };
let phase = 0,
  selectedSquare = "",
  replyTimer,
  hintsUsed = 0;
function renderStudy(focusSquare) {
  const position = studyPositions[phase],
    squares = document.createDocumentFragment();
  for (let rank = 8; rank >= 1; rank--)
    for (let file = 0; file < 8; file++) {
      const square = "abcdefgh"[file] + rank,
        piece = position.pieces[square];
      const permitted = position.legal[selectedSquare]?.includes(square);
      const active = phase === 0 || phase === 2;
      const cell = document.createElement("button");
      cell.type = "button";
      cell.dataset.square = square;
      cell.className = [
        "square",
        (rank + file) % 2 === 0 ? "" : "dark",
        selectedSquare === square ? "selected" : "",
        permitted ? "available" : "",
      ].join(" ");
      cell.disabled = !active || !(piece?.[0] === "w" || permitted);
      cell.setAttribute(
        "aria-label",
        square +
          (piece
            ? ", " +
              (piece[0] === "w" ? "white " : "black ") +
              pieceNames[piece[1]]
            : "") +
          (permitted ? ", legal move" : ""),
      );
      if (piece) {
        const glyph = document.createElement("span");
        glyph.className = piece[0] === "w" ? "white-piece" : "black-piece";
        glyph.textContent = pieceGlyphs[piece[1]];
        cell.append(glyph);
      }
      if (file === 0 || rank === 1) {
        const coord = document.createElement("small");
        coord.textContent =
          file === 0 && rank === 1
            ? "a1"
            : file === 0
              ? rank
              : "abcdefgh"[file];
        cell.append(coord);
      }
      cell.onclick = () => playSquare(square);
      squares.append(cell);
    }
  chessBoard.replaceChildren(squares);
  hintButton.disabled = phase === 1 || phase === 3;
  if (focusSquare)
    chessBoard
      .querySelector('[data-square="' + focusSquare + '"]:enabled')
      ?.focus({ preventScroll: true });
}
function movePiece(from, to) {
  if (document.documentElement.classList.contains("still")) return;
  const cell = (square) =>
    chessBoard.querySelector('[data-square="' + square + '"]');
  const end = cell(to),
    start = cell(from).getBoundingClientRect(),
    finish = end.getBoundingClientRect();
  end.style.zIndex = 1;
  end
    .querySelector("span")
    .animate(
      [
        {
          transform:
            "translate(" +
            (start.left - finish.left) +
            "px," +
            (start.top - finish.top) +
            "px)",
        },
        { transform: "translate(0,0)" },
      ],
      { duration: 280, easing: "cubic-bezier(.23,1,.32,1)" },
    );
}
function playSquare(square) {
  if (phase !== 0 && phase !== 2) return;
  const position = studyPositions[phase];
  if (position.pieces[square]?.[0] === "w") {
    selectedSquare = selectedSquare === square ? "" : square;
    renderStudy(square);
    chessStatus.textContent = selectedSquare
      ? "Choose a legal destination for the " +
        pieceNames[position.pieces[square][1]] +
        "."
      : "Select a white piece.";
    return;
  }
  if (!position.legal[selectedSquare]?.includes(square)) return;
  const move = selectedSquare + square;
  if ((phase === 0 && move !== "d5g8") || (phase === 2 && move !== "h6f7")) {
    chessStatus.textContent =
      phase === 0
        ? "That move lets Black escape mate in two. Try another line."
        : "That move gives Black another turn. Look for checkmate.";
    renderStudy(selectedSquare);
    return;
  }
  selectedSquare = "";
  hintsUsed = 0;
  if (phase === 0) {
    phase = 1;
    notation.textContent = "1. Qg8+";
    chessStatus.textContent = "Check. Black has one legal reply.";
    renderStudy();
    movePiece("d5", "g8");
    replyTimer = setTimeout(
      () => {
        phase = 2;
        notation.textContent = "1. Qg8+ Rxg8";
        chessStatus.textContent = "Black takes the queen. Find the mate.";
        renderStudy("h6");
        movePiece("f8", "g8");
      },
      document.documentElement.classList.contains("still") ? 0 : 650,
    );
  } else {
    phase = 3;
    document.dispatchEvent(new Event("checkmate"));
    notation.textContent = "1. Qg8+ Rxg8  2. Nf7#";
    chessStatus.textContent =
      "Smothered mate. Black’s own rook and pawns box in the king, and a knight’s check cannot be blocked.";
    renderStudy();
    movePiece("h6", "f7");
    document.querySelector("#reset").focus({ preventScroll: true });
  }
}
hintButton.onclick = () => {
  const hints =
    phase === 0
      ? [
          "Which black piece could block its own king’s escape?",
          "The knight protects g8. What could you offer on that square?",
        ]
      : [
          "The king is boxed in by its own pieces.",
          "Look for a knight check from f7.",
        ];
  chessStatus.textContent = hints[Math.min(hintsUsed++, 1)];
};
document.querySelector("#reset").onclick = () => {
  clearTimeout(replyTimer);
  phase = 0;
  hintsUsed = 0;
  selectedSquare = "";
  notation.textContent = "";
  chessStatus.textContent = "Select a white piece to see its legal moves.";
  renderStudy();
};
renderStudy();
