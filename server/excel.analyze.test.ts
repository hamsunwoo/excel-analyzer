import { describe, expect, it } from "vitest";
import { parseExcelFile, calculateStatistics, generateChartData } from "./excelAnalyzer";
import * as XLSX from "xlsx";

describe("Excel Analyzer", () => {
  it("should parse Excel file with multiple sheets", () => {
    // Create a simple workbook with test data
    const ws1 = XLSX.utils.aoa_to_sheet([
      ["Name", "Age", "Score"],
      ["Alice", 25, 85],
      ["Bob", 30, 90],
      ["Charlie", 35, 78],
    ]);

    const ws2 = XLSX.utils.aoa_to_sheet([
      ["Product", "Price", "Quantity"],
      ["Apple", 1.5, 100],
      ["Banana", 0.8, 150],
    ]);

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws1, "Students");
    XLSX.utils.book_append_sheet(wb, ws2, "Products");

    const buffer = XLSX.write(wb, { type: "buffer", bookType: "xlsx" });

    const sheets = parseExcelFile(buffer);

    expect(sheets).toHaveLength(2);
    expect(sheets[0]?.sheetName).toBe("Students");
    expect(sheets[0]?.headers).toEqual(["Name", "Age", "Score"]);
    expect(sheets[0]?.data).toHaveLength(3);
    expect(sheets[1]?.sheetName).toBe("Products");
  });

  it("should calculate statistics correctly", () => {
    const sheetData = {
      sheetName: "Test",
      headers: ["Name", "Value"],
      data: [
        ["A", 10],
        ["B", 20],
        ["C", 30],
        ["D", 40],
        ["E", 50],
      ],
    };

    const stats = calculateStatistics(sheetData);

    expect(stats).toHaveLength(2);

    const valueStats = stats.find((s) => s.column === "Value");
    expect(valueStats).toBeDefined();
    expect(valueStats?.count).toBe(5);
    expect(valueStats?.sum).toBe(150);
    expect(valueStats?.mean).toBe(30);
    expect(valueStats?.median).toBe(30);
    expect(valueStats?.min).toBe(10);
    expect(valueStats?.max).toBe(50);
  });

  it("should generate chart data from sheet", () => {
    const sheetData = {
      sheetName: "Sales",
      headers: ["Month", "Revenue", "Profit"],
      data: [
        ["Jan", 1000, 200],
        ["Feb", 1500, 300],
        ["Mar", 1200, 250],
      ],
    };

    const charts = generateChartData(sheetData);

    expect(charts.length).toBeGreaterThan(0);
    expect(charts[0]?.sheetName).toBe("Sales");
    expect(charts[0]?.labels).toEqual(["Jan", "Feb", "Mar"]);
    expect(charts[0]?.datasets.length).toBeGreaterThan(0);
  });

  it("should handle empty sheets gracefully", () => {
    const ws = XLSX.utils.aoa_to_sheet([]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Empty");

    const buffer = XLSX.write(wb, { type: "buffer", bookType: "xlsx" });
    const sheets = parseExcelFile(buffer);

    expect(sheets).toHaveLength(0);
  });

  it("should handle non-numeric data in statistics", () => {
    const sheetData = {
      sheetName: "Mixed",
      headers: ["Name", "Category"],
      data: [
        ["Item1", "A"],
        ["Item2", "B"],
        ["Item3", "C"],
      ],
    };

    const stats = calculateStatistics(sheetData);

    expect(stats).toHaveLength(2);
    stats.forEach((stat) => {
      expect(stat.count).toBeGreaterThan(0);
      expect(stat.sum).toBeUndefined();
      expect(stat.mean).toBeUndefined();
    });
  });
});
