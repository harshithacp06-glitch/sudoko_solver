package com.sudoku;

import java.util.ArrayList;
import java.util.List;

/**
 * SudokuSolver - Implements the Sudoku puzzle solving logic as a 
 * Constraint Satisfaction Problem (CSP).
 * 
 * CORE ALGORITHMS:
 * 1. Minimum Remaining Values (MRV): To pick the most specialized variable.
 * 2. Forward Checking: To reduce the search space and fail fast.
 * 3. Constraint Propagation: To ensure all Sudoku rules are followed.
 */
public class SudokuSolver {
    private int size;
    private int boxSize;
    private int[][] board;

    public SudokuSolver(int[][] board) {
        this.size = board.length;
        this.boxSize = (int) Math.sqrt(this.size);
        this.board = new int[size][size];
        for (int i = 0; i < size; i++) {
            System.arraycopy(board[i], 0, this.board[i], 0, size);
        }
    }

    /**
     * Public solve method.
     * Uses Controlled Backtracking with CSP heuristics.
     */
    public boolean solveSudoku() {
        return backtrack();
    }

    /**
     * The core recursive search algorithm.
     */
    private boolean backtrack() {
        // Step 1: Select cell using MRV (Minimum Remaining Values)
        int[] cell = selectMRVCell();
        
        // If cell is null, it means there are no more empty cells (Solved!)
        if (cell == null) return true;
        
        // If cell[0] is -1, it indicates an empty cell with no possible values (Dead end)
        if (cell[0] == -1) return false;

        int row = cell[0];
        int col = cell[1];

        // Step 2: Get Domain (potential values) for the selected cell
        List<Integer> domain = getDomain(row, col);

        for (int value : domain) {
            board[row][col] = value;

            // Step 3: Forward Checking 
            if (forwardCheck(row, col)) {
                if (backtrack()) return true;
            }

            // Step 4: Backtrack if no solution was found
            board[row][col] = 0;
        }

        return false;
    }

    /**
     * MRV Heuristic: Finds the empty cell with the smallest domain size.
     * Returns {row, col} or null if no empty cells.
     */
    private int[] selectMRVCell() {
        int minDomain = size + 1;
        int[] bestCell = null;
        boolean foundEmpty = false;

        for (int r = 0; r < size; r++) {
            for (int c = 0; c < size; c++) {
                if (board[r][c] == 0) {
                    foundEmpty = true;
                    int dSize = getDomain(r, c).size();
                    
                    // Dead end detection: Empty cell with no possible moves
                    if (dSize == 0) return new int[]{-1, -1};

                    if (dSize < minDomain) {
                        minDomain = dSize;
                        bestCell = new int[]{r, c};
                    }
                    if (minDomain == 1) return bestCell;
                }
            }
        }
        return bestCell;
    }

    /**
     * Calculates the domain for a specific cell based on Sudoku constraints.
     */
    private List<Integer> getDomain(int row, int col) {
        List<Integer> domain = new ArrayList<>();
        for (int v = 1; v <= size; v++) {
            if (isValid(row, col, v)) {
                domain.add(v);
            }
        }
        return domain;
    }

    /**
     * Forward Checking: Checks if neighbors still have possible moves after an assignment.
     */
    private boolean forwardCheck(int row, int col) {
        // Check neighbors in the same row and column
        for (int i = 0; i < size; i++) {
            if (board[row][i] == 0 && getDomain(row, i).isEmpty()) return false;
            if (board[i][col] == 0 && getDomain(i, col).isEmpty()) return false;
        }

        // Check subgrid neighbors
        int br = row - (row % boxSize);
        int bc = col - (col % boxSize);
        for (int r = 0; r < boxSize; r++) {
            for (int i = 0; i < boxSize; i++) {
                int tr = br + r;
                int tc = bc + i;
                if (board[tr][tc] == 0 && getDomain(tr, tc).isEmpty()) return false;
            }
        }
        return true;
    }

    /**
     * Validates row, column, and subgrid constraints.
     */
    private boolean isValid(int row, int col, int value) {
        for (int i = 0; i < size; i++) {
            if (board[row][i] == value || board[i][col] == value) return false;
        }
        int br = row - (row % boxSize);
        int bc = col - (col % boxSize);
        for (int r = 0; r < boxSize; r++) {
            for (int c = 0; c < boxSize; c++) {
                if (board[br + r][bc + c] == value) return false;
            }
        }
        return true;
    }

    public int[][] getBoard() {
        return board;
    }
}
