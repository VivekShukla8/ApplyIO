import React from "react";
import { AiOutlineClose } from "react-icons/ai";
import { HiOutlineDownload } from "react-icons/hi";

const ResumeModal = ({ imageUrl, onClose }) => {
  const [pdfObjectUrl, setPdfObjectUrl] = React.useState(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(false);

  console.log("[ResumeModal] Rendering with imageUrl:", imageUrl);

  const handleDownload = async () => {
    try {
      console.log("[ResumeModal] Download: fetching", imageUrl);
      const response = await fetch(imageUrl, { credentials: "include" });
      console.log("[ResumeModal] Download: response status", response.status);
      const blob = await response.blob();
      console.log("[ResumeModal] Download: blob size", blob.size, "type", blob.type);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "resume.pdf";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("[ResumeModal] Download error:", err);
      window.open(imageUrl, "_blank");
    }
  };

  React.useEffect(() => {
    let cancelled = false;
    const loadPdf = async () => {
      try {
        setLoading(true);
        setError(false);
        console.log("[ResumeModal] Fetching PDF from:", imageUrl);
        const response = await fetch(imageUrl, { credentials: "include" });
        console.log("[ResumeModal] Fetch response status:", response.status);
        console.log("[ResumeModal] Fetch content-type:", response.headers.get("content-type"));
        
        if (!response.ok) {
          const text = await response.text();
          console.error("[ResumeModal] Fetch failed:", response.status, text);
          throw new Error(`Failed to load: ${response.status}`);
        }
        
        const blob = await response.blob();
        console.log("[ResumeModal] Blob size:", blob.size, "type:", blob.type);
        
        if (!cancelled) {
          const url = window.URL.createObjectURL(blob);
          console.log("[ResumeModal] Object URL created:", url);
          setPdfObjectUrl(url);
        }
      } catch (err) {
        console.error("[ResumeModal] Load error:", err);
        if (!cancelled) setError(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    loadPdf();
    return () => {
      cancelled = true;
    };
  }, [imageUrl]);

  // Cleanup object URL on unmount
  React.useEffect(() => {
    return () => {
      if (pdfObjectUrl) {
        window.URL.revokeObjectURL(pdfObjectUrl);
      }
    };
  }, [pdfObjectUrl]);

  return (
    <div className="resume-modal" onClick={onClose}>
      <div className="resume-modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="resume-modal-toolbar">
          <span className="resume-modal-title">Resume Preview</span>
          <div className="resume-modal-actions">
            <button
              className="resume-modal-btn download"
              onClick={handleDownload}
              title="Download Resume"
            >
              <HiOutlineDownload />
              <span>Download</span>
            </button>
            <button
              className="resume-modal-btn close"
              onClick={onClose}
              title="Close"
            >
              <AiOutlineClose />
            </button>
          </div>
        </div>
        <div className="resume-modal-body">
          {loading && (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", color: "#888" }}>
              Loading resume...
            </div>
          )}
          {error && (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", color: "#ef4444", gap: "12px" }}>
              <p>Failed to load resume preview</p>
              <button onClick={handleDownload} style={{ padding: "8px 16px", background: "#4361ee", color: "#fff", border: "none", borderRadius: "6px", cursor: "pointer" }}>
                Download Instead
              </button>
            </div>
          )}
          {!loading && !error && pdfObjectUrl && (
            <iframe
              src={pdfObjectUrl}
              title="Resume PDF"
              style={{ width: "100%", height: "100%", border: "none" }}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default ResumeModal;
