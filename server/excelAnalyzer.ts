import * as XLSX from "xlsx";

export interface SheetData {
  sheetName: string;
  data: any[][];
  headers: string[];
}

export interface Statistics {
  column: string;
  count: number;
  sum?: number;
  mean?: number;
  median?: number;
  min?: number;
  max?: number;
  stdDev?: number;
}

export interface AnalysisResult {
  sheets: SheetData[];
  statistics: Record<string, Statistics[]>;
  chartData: ChartDataset[];
}

export interface ChartDataset {
  sheetName: string;
  type: "bar" | "line" | "pie";
  labels: string[];
  datasets: {
    label: string;
    data: number[];
  }[];
}

/**
 * Parse Excel file buffer and extract all sheets
 */
export function parseExcelFile(buffer: Buffer): SheetData[] {
  const workbook = XLSX.read(buffer, { type: "buffer" });
  const sheets: SheetData[] = [];

  for (const sheetName of workbook.SheetNames) {
    const worksheet = workbook.Sheets[sheetName];
    if (!worksheet) continue;

    const jsonData: any[][] = XLSX.utils.sheet_to_json(worksheet, {
      header: 1,
      defval: null,
    });

    if (jsonData.length === 0) continue;

    const headers = (jsonData[0] || []).map((h: any) => String(h || ""));
    const data = jsonData.slice(1);

    sheets.push({
      sheetName,
      headers,
      data,
    });
  }

  return sheets;
}

/**
 * Calculate statistics for numeric columns
 */
export function calculateStatistics(sheetData: SheetData): Statistics[] {
  const { headers, data } = sheetData;
  const stats: Statistics[] = [];

  for (let colIndex = 0; colIndex < headers.length; colIndex++) {
    const columnName = headers[colIndex] || `Column ${colIndex + 1}`;
    const values = data
      .map((row) => row[colIndex])
      .filter((val) => val !== null && val !== undefined && val !== "");

    const numericValues = values
      .map((v) => (typeof v === "number" ? v : parseFloat(String(v))))
      .filter((v) => !isNaN(v));

    if (numericValues.length === 0) {
      stats.push({
        column: columnName,
        count: values.length,
      });
      continue;
    }

    const sum = numericValues.reduce((acc, val) => acc + val, 0);
    const mean = sum / numericValues.length;
    const sorted = [...numericValues].sort((a, b) => a - b);
    const median =
      sorted.length % 2 === 0
        ? (sorted[sorted.length / 2 - 1]! + sorted[sorted.length / 2]!) / 2
        : sorted[Math.floor(sorted.length / 2)]!;

    const variance =
      numericValues.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0) /
      numericValues.length;
    const stdDev = Math.sqrt(variance);

    stats.push({
      column: columnName,
      count: numericValues.length,
      sum,
      mean,
      median,
      min: Math.min(...numericValues),
      max: Math.max(...numericValues),
      stdDev,
    });
  }

  return stats;
}

/**
 * Generate chart data from sheet data
 */
export function generateChartData(sheetData: SheetData): ChartDataset[] {
  const { sheetName, headers, data } = sheetData;
  const charts: ChartDataset[] = [];

  if (data.length === 0 || headers.length === 0) return charts;

  // Find first text column for labels and numeric columns for data
  let labelColumnIndex = -1;
  const numericColumns: number[] = [];

  for (let i = 0; i < headers.length; i++) {
    const columnValues = data.map((row) => row[i]);
    const numericCount = columnValues.filter((v) => {
      if (v === null || v === undefined || v === "") return false;
      const num = typeof v === "number" ? v : parseFloat(String(v));
      return !isNaN(num);
    }).length;

    if (numericCount > columnValues.length * 0.5) {
      numericColumns.push(i);
    } else if (labelColumnIndex === -1 && columnValues.length > 0) {
      labelColumnIndex = i;
    }
  }

  if (labelColumnIndex === -1 || numericColumns.length === 0) return charts;

  // Limit to first 20 rows for charts
  const limitedData = data.slice(0, 20);
  const labels = limitedData.map((row) => String(row[labelColumnIndex] || ""));

  // Bar chart with all numeric columns
  if (numericColumns.length > 0) {
    charts.push({
      sheetName,
      type: "bar",
      labels,
      datasets: numericColumns.slice(0, 5).map((colIndex) => ({
        label: headers[colIndex] || `Column ${colIndex + 1}`,
        data: limitedData.map((row) => {
          const val = row[colIndex];
          const num = typeof val === "number" ? val : parseFloat(String(val));
          return isNaN(num) ? 0 : num;
        }),
      })),
    });
  }

  // Line chart for first numeric column
  if (numericColumns.length > 0) {
    const firstNumCol = numericColumns[0]!;
    charts.push({
      sheetName,
      type: "line",
      labels,
      datasets: [
        {
          label: headers[firstNumCol] || `Column ${firstNumCol + 1}`,
          data: limitedData.map((row) => {
            const val = row[firstNumCol];
            const num = typeof val === "number" ? val : parseFloat(String(val));
            return isNaN(num) ? 0 : num;
          }),
        },
      ],
    });
  }

  // Pie chart: sum of first numeric column grouped by labels
  if (numericColumns.length > 0 && labels.length <= 10) {
    const firstNumCol = numericColumns[0]!;
    const groupedData = new Map<string, number>();

    limitedData.forEach((row, idx) => {
      const label = labels[idx] || "Unknown";
      const val = row[firstNumCol];
      const num = typeof val === "number" ? val : parseFloat(String(val));
      if (!isNaN(num)) {
        groupedData.set(label, (groupedData.get(label) || 0) + num);
      }
    });

    const pieLabels = Array.from(groupedData.keys());
    const pieData = Array.from(groupedData.values());

    charts.push({
      sheetName,
      type: "pie",
      labels: pieLabels,
      datasets: [
        {
          label: headers[firstNumCol] || `Column ${firstNumCol + 1}`,
          data: pieData,
        },
      ],
    });
  }

  return charts;
}

/**
 * Analyze Excel file and return comprehensive results
 */
export function analyzeExcelFile(buffer: Buffer): AnalysisResult {
  const sheets = parseExcelFile(buffer);
  const statistics: Record<string, Statistics[]> = {};
  const chartData: ChartDataset[] = [];

  for (const sheet of sheets) {
    statistics[sheet.sheetName] = calculateStatistics(sheet);
    chartData.push(...generateChartData(sheet));
  }

  return {
    sheets,
    statistics,
    chartData,
  };
}
