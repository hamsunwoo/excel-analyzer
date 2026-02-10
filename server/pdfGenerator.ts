import puppeteer from "puppeteer";

export interface PDFGenerationData {
  fileName: string;
  aiInsights: string;
  statistics: Record<string, any[]>;
  sheets: Array<{
    sheetName: string;
    headers: string[];
    data: any[][];
  }>;
}

/**
 * Generate PDF report from analysis data
 */
export async function generatePDFReport(data: PDFGenerationData): Promise<Buffer> {
  const html = generateHTML(data);

  const browser = await puppeteer.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: "networkidle0" });

    const pdfBuffer = await page.pdf({
      format: "A4",
      printBackground: true,
      margin: {
        top: "20mm",
        right: "15mm",
        bottom: "20mm",
        left: "15mm",
      },
    });

    return Buffer.from(pdfBuffer);
  } finally {
    await browser.close();
  }
}

function generateHTML(data: PDFGenerationData): string {
  const { fileName, aiInsights, statistics, sheets } = data;

  const statsHTML = Object.entries(statistics)
    .map(([sheetName, stats]) => {
      const tableRows = stats
        .map(
          (stat: any) => `
        <tr>
          <td>${stat.column}</td>
          <td>${stat.count}</td>
          <td>${stat.sum?.toFixed(2) || "-"}</td>
          <td>${stat.mean?.toFixed(2) || "-"}</td>
          <td>${stat.median?.toFixed(2) || "-"}</td>
          <td>${stat.min?.toFixed(2) || "-"}</td>
          <td>${stat.max?.toFixed(2) || "-"}</td>
          <td>${stat.stdDev?.toFixed(2) || "-"}</td>
        </tr>
      `
        )
        .join("");

      return `
        <div class="sheet-section">
          <h2>${sheetName} - 통계 분석</h2>
          <table>
            <thead>
              <tr>
                <th>컬럼</th>
                <th>개수</th>
                <th>합계</th>
                <th>평균</th>
                <th>중앙값</th>
                <th>최소값</th>
                <th>최대값</th>
                <th>표준편차</th>
              </tr>
            </thead>
            <tbody>
              ${tableRows}
            </tbody>
          </table>
        </div>
      `;
    })
    .join("");

  const dataPreviewHTML = sheets
    .map((sheet) => {
      const headerRow = sheet.headers.map((h) => `<th>${h}</th>`).join("");
      const dataRows = sheet.data
        .slice(0, 20)
        .map(
          (row) =>
            `<tr>${row
              .map((cell) => `<td>${cell !== null && cell !== undefined ? String(cell) : "-"}</td>`)
              .join("")}</tr>`
        )
        .join("");

      return `
        <div class="sheet-section">
          <h2>${sheet.sheetName} - 데이터 미리보기</h2>
          <table>
            <thead>
              <tr>${headerRow}</tr>
            </thead>
            <tbody>
              ${dataRows}
            </tbody>
          </table>
        </div>
      `;
    })
    .join("");

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>Excel Analysis Report</title>
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        
        body {
          font-family: 'Noto Sans KR', 'Malgun Gothic', sans-serif;
          line-height: 1.6;
          color: #333;
          background: #fff;
          padding: 20px;
        }
        
        .header {
          text-align: center;
          margin-bottom: 30px;
          padding-bottom: 20px;
          border-bottom: 3px solid #e91e63;
        }
        
        .header h1 {
          font-size: 32px;
          color: #e91e63;
          margin-bottom: 10px;
          font-weight: 700;
        }
        
        .header p {
          font-size: 16px;
          color: #666;
        }
        
        .section {
          margin-bottom: 40px;
          page-break-inside: avoid;
        }
        
        .section h2 {
          font-size: 24px;
          color: #333;
          margin-bottom: 15px;
          padding-bottom: 10px;
          border-bottom: 2px solid #9c27b0;
        }
        
        .insights {
          background: #f5f5f5;
          padding: 20px;
          border-radius: 8px;
          border-left: 4px solid #2196f3;
        }
        
        .insights p {
          margin-bottom: 10px;
        }
        
        .insights strong {
          color: #2196f3;
        }
        
        table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 15px;
          font-size: 12px;
        }
        
        table th {
          background: #e91e63;
          color: white;
          padding: 10px 8px;
          text-align: left;
          font-weight: 600;
        }
        
        table td {
          padding: 8px;
          border-bottom: 1px solid #ddd;
        }
        
        table tr:nth-child(even) {
          background: #f9f9f9;
        }
        
        .sheet-section {
          margin-bottom: 30px;
          page-break-inside: avoid;
        }
        
        .sheet-section h2 {
          font-size: 20px;
          color: #9c27b0;
          margin-bottom: 10px;
        }
        
        .footer {
          margin-top: 50px;
          text-align: center;
          font-size: 12px;
          color: #999;
          border-top: 1px solid #ddd;
          padding-top: 20px;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>Excel 분석 리포트</h1>
        <p>${fileName}</p>
        <p>생성일: ${new Date().toLocaleString("ko-KR")}</p>
      </div>
      
      <div class="section">
        <h2>AI 인사이트</h2>
        <div class="insights">
          ${aiInsights
            .split("\n")
            .map((line) => `<p>${line}</p>`)
            .join("")}
        </div>
      </div>
      
      ${statsHTML}
      
      ${dataPreviewHTML}
      
      <div class="footer">
        <p>Excel Analyzer - AI 기반 데이터 분석 플랫폼</p>
      </div>
    </body>
    </html>
  `;
}
