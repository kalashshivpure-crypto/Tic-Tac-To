// Game stage
    const boardEl = document.getElementById('board');
    const turnIndicator = document.getElementById('turnIndicator');
    const restartBtn = document.getElementById('restart');
    const resetScoreBtn = document.getElementById('resetScore');
    const scoreX = document.getElementById('scoreX');
    const scoreO = document.getElementById('scoreO');
    const scoreD = document.getElementById('scoreD');

    let board = Array(9).fill(null);
    let currentPlayer = 'X';
    let scores = {X:0,O:0,D:0};

    function getMode(){ return document.querySelector('input[name="mode"]:checked').value; }
    function getStarter(){ return document.querySelector('input[name="start"]:checked').value; }

    function init() {
      boardEl.innerHTML = '';
      for(let i=0;i<9;i++){
        const cell = document.createElement('div');
        cell.className = 'cell';
        cell.dataset.index = i;
        cell.addEventListener('click', onCellClick);
        boardEl.appendChild(cell);
      }
      currentPlayer = getStarter();
      board.fill(null);
      updateTurnUI();
      maybeComputerMove();
    }

    function updateTurnUI(){
      turnIndicator.textContent = currentPlayer;
      document.querySelectorAll('.cell').forEach((c,i)=>{
        c.textContent = board[i]||'';
        c.classList.toggle('disabled', Boolean(board[i]) || isGameOver());
      });
    }

    function onCellClick(e){
      const idx = Number(e.currentTarget.dataset.index);
      if(board[idx] || isGameOver()) return;
      if(getMode()==='pvc' && currentPlayer==='O' && getAIMarker()==='O') return; // prevent click when AI turn
      makeMove(idx, currentPlayer);
    }

    function makeMove(idx, player){
      board[idx]=player;
      const winner = checkWin(board);
      if(winner){
        handleWin(winner);
      } else if(board.every(Boolean)){
        handleDraw();
      } else {
        currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
        updateTurnUI();
        maybeComputerMove();
      }
    }

    function handleWin(player){
      scores[player]++;
      updateScores();
      highlightWinningLine(board);
      setTimeout(()=>{
        alert(player + ' wins!');
        init();
      },200);
    }

    function handleDraw(){
      scores.D++;
      updateScores();
      setTimeout(()=>{ alert('Draw!'); init(); },200);
    }

    function updateScores(){ scoreX.textContent = scores.X; scoreO.textContent = scores.O; scoreD.textContent = scores.D; }

    function checkWin(b){
      const lines = [ [0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6] ];
      for(const [a,b1,c] of lines){
        if(b[a] && b[a]===b[b1] && b[a]===b[c]) return b[a];
      }
      return null;
    }

    function highlightWinningLine(b){
      const lines = [ [0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6] ];
      for(const [a,b1,c] of lines){
        if(b[a] && b[a]===b[b1] && b[a]===b[c]){
          [a,b1,c].forEach(i => document.querySelectorAll('.cell')[i].style.background = '#fef3c7');
          return;
        }
      }
    }

    function isGameOver(){ return Boolean(checkWin(board)) || board.every(Boolean); }

    // simple interface to decide AI marker
    function getAIMarker(){
      // if player chose starter X and mode pvc, then human is X and AI is O (unless starter set differently)
      const starter = getStarter();
      // Ai will play the opposite of starter only if mode pvc
      return starter === 'X' ? 'O' : 'X';
    }

    function maybeComputerMove(){
      if(getMode() !== 'pvc') return;
      const ai = getAIMarker();
      if(currentPlayer !== ai) return;
      // delay to feel natural
      setTimeout(()=>{
        const move = findBestMove(board, ai);
        makeMove(move, ai);
      }, 350);
    }

    // Minimax algorithm for optimal play
    function findBestMove(b, aiPlayer){
      const huPlayer = aiPlayer === 'X' ? 'O' : 'X';
      function minimax(newBoard, player){
        const winner = checkWin(newBoard);
        if(winner === aiPlayer) return {score: 10};
        if(winner === huPlayer) return {score: -10};
        if(newBoard.every(Boolean)) return {score: 0};

        const moves = [];
        for(let i=0;i<9;i++){
          if(!newBoard[i]){
            const move = {};
            move.index = i;
            newBoard[i] = player;
            const result = minimax(newBoard, player === aiPlayer ? huPlayer : aiPlayer);
            move.score = result.score;
            newBoard[i] = null;
            moves.push(move);
          }
        }
        // choose best move
        let bestMove;
        if(player === aiPlayer){
          let bestScore = -Infinity;
          for(const m of moves) if(m.score > bestScore){ bestScore = m.score; bestMove = m; }
        } else {
          let bestScore = Infinity;
          for(const m of moves) if(m.score < bestScore){ bestScore = m.score; bestMove = m; }
        }
        return bestMove;
      }

      const best = minimax(b.slice(), aiPlayer);
      return best.index;
    }

    // Event listeners
    restartBtn.addEventListener('click', init);
    resetScoreBtn.addEventListener('click', ()=>{ if(confirm('Reset scores?')){ scores = {X:0,O:0,D:0}; updateScores(); } });
    document.querySelectorAll('input[name="mode"]').forEach(r=>r.addEventListener('change', ()=>{ init(); }));
    document.querySelectorAll('input[name="start"]').forEach(r=>r.addEventListener('change', ()=>{ init(); }));

    // Initialize
    init();