/**
 * Sudoku Solver & Generator - Final Optimized Version
 * 
 * DESIGN PHILOSOPHY:
 * This project uses Constraint Satisfaction Problem (CSP) techniques 
 * for solving and randomized backtracking for generation.
 */

// --- SHARED UTILITIES ---

/**
 * Validates if placing 'value' at (row, col) violates Sudoku constraints.
 * Shared by both Solver and Generator for consistency.
 */
const SudokuLogic = {
    isValid(board, row, col, value, size) {
        const boxSize = Math.sqrt(size);
        
        // Row and Column check
        for (let i = 0; i < size; i++) {
            if (board[row][i] === value || board[i][col] === value) return false;
        }

        // Subgrid (Box) check
        const boxRowStart = Math.floor(row / boxSize) * boxSize;
        const boxColStart = Math.floor(col / boxSize) * boxSize;

        for (let r = 0; r < boxSize; r++) {
            for (let c = 0; c < boxSize; c++) {
                if (board[boxRowStart + r][boxColStart + c] === value) return false;
            }
        }
        return true;
    }
};

// --- CORE LOGIC CLASSES ---

/**
 * CSP Sudoku Solver
 * Implements MRV (Minimum Remaining Values) and Forward Checking.
 */
class SudokuSolver {
    constructor(board) {
        this.size = board.length;
        this.board = board.map(row => [...row]);
    }

    /**
     * Public solving entry point.
     */
    solveSudoku() {
        return this.#backtrack();
    }

    /**
     * Internal logic exposed for VisualSudokuSolver extension.
     */
    selectMRVCellInternal() { return this.#selectMRVCell(); }
    getPossibleValuesInternal(r, c) { return this.#getPossibleValues(r, c); }
    forwardCheckInternal(r, c) { return this.#forwardCheck(r, c); }

    /**
     * MRV Heuristic: Selects the most constrained empty cell.
     * Reduces the branching factor of the search tree.
     */
    #selectMRVCell() {
        let minChoices = this.size + 1;
        let bestCell = null;

        for (let r = 0; r < this.size; r++) {
            for (let c = 0; c < this.size; c++) {
                if (this.board[r][c] === 0) {
                    const choices = this.#getPossibleValues(r, c).length;
                    
                    if (choices === 0) return -1; // Dead end detection

                    if (choices < minChoices) {
                        minChoices = choices;
                        bestCell = { row: r, col: c };
                    }
                    if (minChoices === 1) return bestCell; // Early exit
                }
            }
        }
        return bestCell;
    }

    /**
     * Constraint Propagation Helper.
     */
    #getPossibleValues(row, col) {
        const possible = [];
        for (let v = 1; v <= this.size; v++) {
            if (SudokuLogic.isValid(this.board, row, col, v, this.size)) {
                possible.push(v);
            }
        }
        return possible;
    }

    /**
     * Forward Checking: Prunes impossible search paths early.
     */
    #forwardCheck(row, col) {
        const boxSize = Math.sqrt(this.size);
        
        // Check row/column neighbors
        for (let i = 0; i < this.size; i++) {
            if (this.board[row][i] === 0 && this.#getPossibleValues(row, i).length === 0) return false;
            if (this.board[i][col] === 0 && this.#getPossibleValues(i, col).length === 0) return false;
        }

        // Check box neighbors
        const br = Math.floor(row / boxSize) * boxSize;
        const bc = Math.floor(col / boxSize) * boxSize;
        for (let r = 0; r < boxSize; r++) {
            for (let c = 0; c < boxSize; c++) {
                if (this.board[br + r][bc + c] === 0 && this.#getPossibleValues(br + r, bc + c).length === 0) return false;
            }
        }
        return true;
    }

    /**
     * Recursive search algorithm with CSP enhancements.
     */
    #backtrack() {
        const cell = this.#selectMRVCell();
        if (cell === null) return true; // Solved
        if (cell === -1) return false; // Dead end

        const { row, col } = cell;
        const values = this.#getPossibleValues(row, col);

        for (const val of values) {
            this.board[row][col] = val;

            if (this.#forwardCheck(row, col)) {
                if (this.#backtrack()) return true;
            }

            this.board[row][col] = 0; // Backtrack
        }
        return false;
    }
}

/**
 * Visual Sudoku Solver
 * Extends basic logic with async/await for real-time visualization.
 */
class VisualSudokuSolver extends SudokuSolver {
    constructor(board, uiRef, delay = 100) {
        super(board);
        this.ui = uiRef;
        this.delay = delay;
        this.isCancelled = false;
    }

    async solveVisual() {
        return await this.#backtrackVisual();
    }

    async #backtrackVisual() {
        if (this.isCancelled) return false;

        const cell = super.selectMRVCellInternal(); // We'll need to make this accessible
        if (cell === null) return true;
        if (cell === -1) return false;

        const { row, col } = cell;
        const values = super.getPossibleValuesInternal(row, col);

        // UI: Highlight current active cell
        this.ui.highlightCell(row, col, 'active');
        await this.sleep(this.delay);

        for (const val of values) {
            if (this.isCancelled) return false;
            
            this.board[row][col] = val;
            this.ui.updateCell(row, col, val, false);
            this.ui.updateAllDomainHints(this.board);
            
            await this.sleep(this.delay);

            if (super.forwardCheckInternal(row, col)) {
                if (await this.#backtrackVisual()) return true;
            }

            if (this.isCancelled) return false;
            
            this.board[row][col] = 0;
            this.ui.updateCell(row, col, 0, false);
            this.ui.highlightCell(row, col, 'backtrack');
            await this.sleep(this.delay / 2);
            this.ui.highlightCell(row, col, 'active');
        }

        this.ui.highlightCell(row, col, null);
        return false;
    }

    sleep(ms) { return new Promise(resolve => setTimeout(resolve, ms)); }
}

/**
 * Randomized Sudoku Generator
 */
class SudokuGenerator {
    constructor(size) {
        this.size = size;
        this.board = Array.from({ length: size }, () => Array(size).fill(0));
    }

    generatePuzzle(emptyCount) {
        this.#fillFullBoard(0, 0);
        this.#removeCells(emptyCount);
        return this.board;
    }

    #fillFullBoard(row, col) {
        if (col === this.size) { row++; col = 0; }
        if (row === this.size) return true;

        const nums = this.#getShuffledNums();
        for (const n of nums) {
            if (SudokuLogic.isValid(this.board, row, col, n, this.size)) {
                this.board[row][col] = n;
                if (this.#fillFullBoard(row, col + 1)) return true;
                this.board[row][col] = 0;
            }
        }
        return false;
    }

    #removeCells(count) {
        let removed = 0;
        let attempts = 0;
        while (removed < count && attempts < (this.size * this.size * 2)) {
            const r = Math.floor(Math.random() * this.size);
            const c = Math.floor(Math.random() * this.size);
            if (this.board[r][c] !== 0) {
                this.board[r][c] = 0;
                removed++;
            }
            attempts++;
        }
    }

    #getShuffledNums() {
        return Array.from({ length: this.size }, (_, i) => i + 1)
            .sort(() => Math.random() - 0.5);
    }
}

// --- UI CONTROLLER ---

const UI = {
    els: {
        board: document.getElementById('sudoku-board'),
        size: document.getElementById('grid-size'),
        genIdx: document.getElementById('generate-btn'),
        visIdx: document.getElementById('visual-btn'),
        solIdx: document.getElementById('solve-btn'),
        resIdx: document.getElementById('reset-btn')
    },

    state: { size: 9, board: [], solver: null },

    init() {
        this.els.size.addEventListener('change', () => this.syncSize());
        this.els.genIdx.addEventListener('click', () => this.runGenerate());
        this.els.visIdx.addEventListener('click', () => this.runVisualSolve());
        this.els.solIdx.addEventListener('click', () => this.runSolve());
        this.els.resIdx.addEventListener('click', () => this.syncSize());
        
        this.syncSize();
    },

    syncSize() {
        if (this.state.solver) this.state.solver.isCancelled = true;
        this.state.size = parseInt(this.els.size.value);
        this.state.board = Array.from({ length: this.state.size }, () => Array(this.state.size).fill(0));
        this.drawGrid();
        this.refreshDisplay(false);
        this.setLoading(false);
    },

    drawGrid() {
        this.els.board.innerHTML = '';
        this.els.board.className = `grid-${this.state.size}x${this.state.size}`;
        for (let i = 0; i < this.state.size * this.state.size; i++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            
            const hintLayer = document.createElement('div');
            hintLayer.className = 'domain-hints';
            cell.appendChild(hintLayer);
            
            const valLayer = document.createElement('span');
            valLayer.className = 'cell-value';
            cell.appendChild(valLayer);

            this.els.board.appendChild(cell);
        }
    },

    runGenerate() {
        this.syncSize();
        const gen = new SudokuGenerator(this.state.size);
        const count = this.state.size === 4 ? 8 : 45;
        this.state.board = gen.generatePuzzle(count);
        this.refreshDisplay(true);
    },

    async runVisualSolve() {
        this.setLoading(true);
        this.state.solver = new VisualSudokuSolver(this.state.board, this, 50);
        const solved = await this.state.solver.solveVisual();
        if (solved) {
            this.state.board = this.state.solver.board;
            this.refreshDisplay(false);
        } else if (!this.state.solver.isCancelled) {
            alert("Unsolvable puzzle!");
        }
        this.setLoading(false);
        this.state.solver = null;
    },

    runSolve() {
        const solver = new SudokuSolver(this.state.board);
        if (solver.solveSudoku()) {
            this.state.board = solver.board;
            this.refreshDisplay(false);
        } else {
            alert("Unsolvable puzzle!");
        }
    },

    setLoading(loading) {
        this.els.genIdx.disabled = loading;
        this.els.solIdx.disabled = loading;
        this.els.size.disabled = loading;
        this.els.visIdx.textContent = loading ? "Stop..." : "Visual Solve";
        if (!loading) this.els.resIdx.disabled = false;
    },

    highlightCell(r, c, type) {
        const cells = this.els.board.children;
        const idx = r * this.state.size + c;
        const cell = cells[idx];
        cell.classList.remove('active-cell', 'backtrack');
        if (type === 'active') cell.classList.add('active-cell');
        if (type === 'backtrack') cell.classList.add('backtrack');
    },

    updateCell(r, c, val, isPrefilled) {
        const idx = r * this.state.size + c;
        const cell = this.els.board.children[idx];
        const valSpan = cell.querySelector('.cell-value');
        valSpan.textContent = val || '';
        if (isPrefilled) cell.classList.add('prefilled');
        else if (val !== 0) cell.classList.add('solved');
        else cell.classList.remove('solved', 'prefilled');
    },

    updateAllDomainHints(currentBoard) {
        const cells = this.els.board.children;
        for (let i = 0; i < cells.length; i++) {
            const r = Math.floor(i / this.state.size);
            const c = i % this.state.size;
            const hintLayer = cells[i].querySelector('.domain-hints');
            hintLayer.innerHTML = '';
            
            if (currentBoard[r][c] === 0) {
                const domain = [];
                for (let v = 1; v <= this.state.size; v++) {
                    if (SudokuLogic.isValid(currentBoard, r, c, v, this.state.size)) {
                        domain.push(v);
                    }
                }
                domain.forEach(v => {
                    const dSpan = document.createElement('span');
                    dSpan.className = 'domain-hint-val';
                    dSpan.textContent = v;
                    hintLayer.appendChild(dSpan);
                });
            }
        }
    },

    refreshDisplay(isNew) {
        const size = this.state.size;
        for (let r = 0; r < size; r++) {
            for (let c = 0; c < size; c++) {
                this.updateCell(r, c, this.state.board[r][c], isNew);
            }
        }
        this.updateAllDomainHints(this.state.board);
    }
};

UI.init();
