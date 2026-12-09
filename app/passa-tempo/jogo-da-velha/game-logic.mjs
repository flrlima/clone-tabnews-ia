const winningLines = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

export function getWinner(board) {
  for (const [first, second, third] of winningLines) {
    if (
      board[first] &&
      board[first] === board[second] &&
      board[first] === board[third]
    ) {
      return board[first];
    }
  }

  return null;
}

export function getScoreResult(board, playerSymbol) {
  const winner = getWinner(board);
  if (winner) {
    return winner === playerSymbol ? "you" : "opponent";
  }

  return board.every(Boolean) ? "draws" : null;
}

function getAvailableMoves(board) {
  return board.flatMap((cell, index) => (cell ? [] : [index]));
}

function findWinningMove(board, symbol) {
  return getAvailableMoves(board).find((index) => {
    const nextBoard = [...board];
    nextBoard[index] = symbol;
    return getWinner(nextBoard) === symbol;
  });
}

function getRandomMove(board) {
  const moves = getAvailableMoves(board);
  return moves[Math.floor(Math.random() * moves.length)];
}

function getHardMove(board, computerSymbol, playerSymbol) {
  function minimax(position, currentSymbol, depth) {
    const winner = getWinner(position);
    if (winner === computerSymbol) {
      return 10 - depth;
    }
    if (winner === playerSymbol) {
      return depth - 10;
    }

    const moves = getAvailableMoves(position);
    if (moves.length === 0) {
      return 0;
    }

    const nextSymbol =
      currentSymbol === computerSymbol ? playerSymbol : computerSymbol;
    const scores = moves.map((index) => {
      const nextPosition = [...position];
      nextPosition[index] = currentSymbol;
      return minimax(nextPosition, nextSymbol, depth + 1);
    });

    return currentSymbol === computerSymbol
      ? Math.max(...scores)
      : Math.min(...scores);
  }

  let bestMove = null;
  let bestScore = -Infinity;

  for (const index of getAvailableMoves(board)) {
    const nextBoard = [...board];
    nextBoard[index] = computerSymbol;
    const score = minimax(nextBoard, playerSymbol, 1);

    if (score > bestScore) {
      bestScore = score;
      bestMove = index;
    }
  }

  return bestMove;
}

export function getComputerMove(
  board,
  computerSymbol,
  playerSymbol,
  difficulty,
) {
  if (difficulty === "easy") {
    return getRandomMove(board);
  }

  const winningMove = findWinningMove(board, computerSymbol);
  if (winningMove !== undefined) {
    return winningMove;
  }

  if (difficulty === "medium") {
    const blockingMove = findWinningMove(board, playerSymbol);
    return blockingMove ?? getRandomMove(board);
  }

  return getHardMove(board, computerSymbol, playerSymbol);
}
