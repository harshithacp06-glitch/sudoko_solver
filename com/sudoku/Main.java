package com.sudoku;

/**
 * Main - Entry point for the Java version of the Sudoku Solver.
 * This class demonstrates the usage of SudokuGenerator and SudokuSolver.
 */
public class Main {
    public static void main(String[] args) {
        System.out.println("=== Sudoku CSP Solver (Java Version) ===\n");

        // Example 1: 4x4 Sudoku
        System.out.println("--- 4x4 Sudoku Example ---");
        runExample(4, 8);

        System.out.println("\n----------------------------\n");

        // Example 2: 9x9 Sudoku
        System.out.println("--- 9x9 Sudoku Example ---");
        runExample(9, 45);
    }

    /**
     * Helper to run a generation and solving example for a given size.
     */
    private static void runExample(int size, int emptyCount) {
        // Step 1: Generate a puzzle
        SudokuGenerator generator = new SudokuGenerator(size);
        int[][] puzzle = generator.generatePuzzle(emptyCount);

        System.out.println("Generated Puzzle (" + size + "x" + size + "):");
        printBoard(puzzle);

        // Step 2: Solve the puzzle using the CSP solver
        SudokuSolver solver = new SudokuSolver(puzzle);
        System.out.println("\nSolving using CSP (MRV + Forward Checking)...");
        
        long startTime = System.currentTimeMillis();
        boolean solved = solver.solveSudoku();
        long endTime = System.currentTimeMillis();

        if (solved) {
            System.out.println("Solved successfully in " + (endTime - startTime) + "ms!");
            printBoard(solver.getBoard());
        } else {
            System.out.println("Failure: This puzzle has no valid solution.");
        }
    }

    /**
     * Primitive board printer for console visualization.
     */
    private static void printBoard(int[][] board) {
        int size = board.length;
        int boxSize = (int) Math.sqrt(size);
        
        for (int r = 0; r < size; r++) {
            if (r % boxSize == 0 && r != 0) {
                System.out.println("-".repeat(size * 2 + boxSize));
            }
            for (int c = 0; c < size; c++) {
                if (c % boxSize == 0 && c != 0) {
                    System.out.print("| ");
                }
                System.out.print(board[r][c] == 0 ? ". " : board[r][c] + " ");
            }
            System.out.println();
        }
    }
}
