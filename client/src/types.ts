export type DocumentStatus = "UPLOADED" | "PROCESSING" | "INDEXED" | "FAILED";
export type FileType = "PDF" | "DOCX" | "TXT";

export type DocumentRecord = {
  id: string;
  name: string;
  originalName: string;
  type: FileType;
  mimeType: string;
  size: number;
  uploadDate: string;
  status: DocumentStatus;
  extractedText?: string | null;
  errorMessage?: string | null;
  processingTime?: number | null;
  uploadedBy?: {
    id: string;
    name: string;
    email: string;
  };
  chunks?: DocumentChunk[];
  _count?: {
    chunks: number;
  };
};

export type DocumentChunk = {
  id: string;
  documentId: string;
  chunkIndex: number;
  chunkText: string;
  embeddingId?: string | null;
  tokenCount: number;
};

export type SearchResult = {
  chunkId: string;
  documentId: string;
  documentName: string;
  fileType: FileType;
  uploadDate: string;
  chunkText: string;
  chunkIndex: number;
  similarityScore: number;
};

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: SearchResult[];
  confidenceScore?: number;
};
