// Dynamic parser for PDF, Word DOCX, and raw textual formats without top-level build dependencies

async function extractPdfText(buffer: Buffer): Promise<string> {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const pdfParse = require('pdf-parse');
    const data = await pdfParse(buffer);
    return data.text || '';
  } catch (err) {
    console.warn('[Document Parser] pdf-parse direct extraction warning, attempting stream fallback:', err);
    // Basic fallback: extract readable ASCII string sequences from PDF stream
    const raw = buffer.toString('utf-8');
    const matches = raw.match(/\(([^()]+)\)/g);
    if (matches && matches.length > 0) {
      return matches.map((m) => m.slice(1, -1)).join(' ');
    }
    return '';
  }
}

async function extractDocxText(buffer: Buffer): Promise<string> {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const mammoth = require('mammoth');
    const result = await mammoth.extractRawText({ buffer });
    return result.value || '';
  } catch (err) {
    console.warn('[Document Parser] mammoth docx extraction warning, attempting XML stream fallback:', err);
    try {
      const raw = buffer.toString('utf-8');
      const xmlMatches = raw.match(/<w:t[^>]*>([^<]+)<\/w:t>/g);
      if (xmlMatches && xmlMatches.length > 0) {
        return xmlMatches.map((m) => m.replace(/<[^>]+>/g, '')).join(' ');
      }
    } catch {
      // ignore
    }
    return '';
  }
}

/**
 * Extracts clean, dense plain text from uploaded files:
 * Supported formats: .pdf, .docx, .doc, .txt, .md, .markdown, .json, .csv
 * Max file size: 10MB
 */
export async function parseDocumentBuffer(
  buffer: Buffer,
  filename: string,
  mimeType?: string
): Promise<string> {
  const extension = filename.split('.').pop()?.toLowerCase() || '';

  if (extension === 'pdf' || mimeType?.includes('pdf')) {
    const text = await extractPdfText(buffer);
    return cleanExtractedText(text);
  }

  if (extension === 'docx' || extension === 'doc' || mimeType?.includes('word')) {
    const text = await extractDocxText(buffer);
    return cleanExtractedText(text);
  }

  if (
    ['txt', 'md', 'markdown', 'json', 'csv', 'yaml', 'yml'].includes(extension) ||
    mimeType?.includes('text') ||
    mimeType?.includes('json') ||
    mimeType?.includes('csv')
  ) {
    const text = buffer.toString('utf-8');
    return cleanExtractedText(text);
  }

  // Generic fallback: treat as text if UTF-8 decodable
  try {
    const text = buffer.toString('utf-8');
    return cleanExtractedText(text);
  } catch {
    throw new Error(`Unsupported document format for "${filename}". Supported: PDF, DOCX, TXT, MD, JSON, CSV.`);
  }
}

function cleanExtractedText(text: string): string {
  if (!text) return '';
  return text
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
