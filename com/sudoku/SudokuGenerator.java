package com.sudoku;

import java.util.Collections;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;

/**
 * SudokuGenerator - Logic to generate classic Sudoku puzzles.
 * 
 * ALGORITHM:
 * 1. Randomized Recursive Backtracking: To fill a full valid Sudoku board.
 * 2. Digging (Cell Removal): To create a puzzle from the full board.
 */
public class SudokuGenerator {
    private int size;
    private int boxSize;
    private int[][] board;
    private Random random = new Random();

    public SudokuGenerator(int size) {
        this.size = size;
        this.boxSize = (int) Math.sqrt(size);
        this.board = new int[size][size];
    }

    /**
     * Public method to generate a puzzle.
     * @param emptyCount Number of cells to clear.
     */
    public int[][] generatePuzzle(int emptyCount) {
        generateFullBoard();
        removeCells(emptyCount);
        return board;
    }

    /**
     * Fills the entire board with a valid Sudoku configuration.
     */
    public boolean generateFullBoard() {
        return fillRecursive(0, 0);
    }

    /**
     * Randomized recursive filler.
     */
    private boolean fillRecursive(int row, int col) {
        if (col == size) {
            row++;
            col = 0;
        }
        if (row == size) return true;

        List<Integer> nums = getShuffledNumbers();
        for (int num : nums) {
            if (isValid(row, col, num)) {
                board[row][col] = num;
                if (fillRecursive(row, col + 1)) return true;
                board[row][col] = 0;
            }
        }
        return false;
    }

    /**
     * Removes cells to create the puzzle.
     */
    private void removeCells(int count) {
        int removed = 0;
        while (removed < count) {
            int r = random.nextInt(size);
            int c = random.nextInt(size);
            if (board[r][c] != 0) {
                board[r][c] = 0;
                removed++;
            }
        }
    }

    /**
     * Constraint check for row, column, and subgrid.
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

    private List<Integer> getShuffledNumbers() {
        List<Integer> nums = new ArrayList<>();
        for (int i = 1; i <= size; i++) nums.add(i);
        Collections.shuffle(nums);
        return nums;
    }
}
