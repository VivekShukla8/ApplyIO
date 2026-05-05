import { createRequire } from "module";
const require = createRequire(import.meta.url);
const { PDFParse } = require("pdf-parse");

const extractPdfText = async (pdfUrl) => {
  let parser = null;
  try {
    // Convert raw Cloudinary URLs to image URLs for public access
    let fetchUrl = pdfUrl;
    if (fetchUrl.includes("/raw/upload/")) {
      fetchUrl = fetchUrl.replace("/raw/upload/", "/image/upload/");
      console.log("[extractPdfText] Converted URL:", fetchUrl);
    }

    // Download PDF as buffer first (more reliable than URL loading)
    console.log("[extractPdfText] Fetching:", fetchUrl);
    const response = await fetch(fetchUrl, {
      signal: AbortSignal.timeout(15000),
    });

    if (!response.ok) {
      throw new Error(`Failed to download PDF: ${response.status}`);
    }

    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    console.log("[extractPdfText] Buffer size:", buffer.length);

    // Use pdf-parse v2 PDFParse class
    parser = new PDFParse({ data: buffer });
    const result = await parser.getText();

    // Clean extracted text
    const cleanedText = result.text
      .replace(/\n{3,}/g, "\n\n")
      .replace(/[ \t]+/g, " ")
      .trim();

    // If text is too short, likely a scanned image PDF
    if (!cleanedText || cleanedText.length < 50) {
      return {
        success: false,
        text: "",
        error:
          "Resume appears to be a scanned image PDF. Text could not be extracted. Please use a text-based PDF resume.",
      };
    }

    return {
      success: true,
      text: cleanedText,
      pageCount: result.numpages || 1,
    };
  } catch (error) {
    console.error("PDF extraction error:", error.message);
    return {
      success: false,
      text: "",
      error: `PDF extraction failed: ${error.message}`,
    };
  } finally {
    if (parser) {
      try { await parser.destroy(); } catch (e) { /* ignore */ }
    }
  }
};

export default extractPdfText;
