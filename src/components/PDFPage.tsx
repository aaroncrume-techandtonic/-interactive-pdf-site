'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import LoadingSpinner from './LoadingSpinner';

interface PDFPageProps {
  pdfPath: string;
  pageNumber: number;
  isVisible: boolean;
  isPriority?: boolean;
}

type PDFDocumentProxy = import('pdfjs-dist').PDFDocumentProxy;

let pdfCache: Map<string, PDFDocumentProxy> = new Map();

async function getDocument(path: string): Promise<PDFDocumentProxy> {
  if (pdfCache.has(path)) {
    return pdfCache.get(path)!;
  }

  const pdfjsLib = await import('pdfjs-dist');
  pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdn.jsdelivr.net/npm/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

  const doc = await pdfjsLib.getDocument(path).promise;
  pdfCache.set(path, doc);
  return doc;
}

export default function PDFPage({
  pdfPath,
  pageNumber,
  isVisible,
  isPriority = false,
}: PDFPageProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [status, setStatus] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const renderingRef = useRef(false);

  const renderPage = useCallback(async () => {
    if (renderingRef.current || status === 'done') return;
    renderingRef.current = true;
    setStatus('loading');

    try {
      const doc = await getDocument(pdfPath);

      if (pageNumber > doc.numPages) {
        setStatus('error');
        setErrorMsg(`Page ${pageNumber} does not exist (PDF has ${doc.numPages} pages).`);
        renderingRef.current = false;
        return;
      }

      const page = await doc.getPage(pageNumber);
      const canvas = canvasRef.current;
      if (!canvas) {
        renderingRef.current = false;
        return;
      }

      const container = canvas.parentElement;
      const containerWidth = container?.clientWidth ?? 800;
      const viewport = page.getViewport({ scale: 1 });
      const scale = containerWidth / viewport.width;
      const scaledViewport = page.getViewport({ scale });

      canvas.width = scaledViewport.width;
      canvas.height = scaledViewport.height;

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        renderingRef.current = false;
        return;
      }

      await page.render({ canvasContext: ctx, viewport: scaledViewport }).promise;
      setStatus('done');
    } catch (err) {
      console.error('PDF render error:', err);
      setErrorMsg('Failed to load page. Please check the PDF path.');
      setStatus('error');
    }

    renderingRef.current = false;
  }, [pdfPath, pageNumber, status]);

  useEffect(() => {
    if ((isVisible || isPriority) && status === 'idle') {
      renderPage();
    }
  }, [isVisible, isPriority, status, renderPage]);

  return (
    <div className="w-full pdf-canvas-wrapper relative">
      {status === 'loading' && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-900/80 z-10 rounded-lg">
          <LoadingSpinner label={`Loading page ${pageNumber}...`} />
        </div>
      )}
      {status === 'error' && (
        <div className="flex flex-col items-center justify-center py-24 text-center px-4">
          <div className="text-4xl mb-3">📄</div>
          <p className="text-gray-400 text-sm max-w-xs">{errorMsg || 'Could not render this page.'}</p>
        </div>
      )}
      <canvas
        ref={canvasRef}
        className={`w-full rounded-lg shadow-2xl transition-opacity duration-500 ${
          status === 'done' ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
}
