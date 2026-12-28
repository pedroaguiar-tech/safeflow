'use client';

import { useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ImagePlus,
  RotateCcw,
  Trash2,
  Undo2,
} from 'lucide-react';

type RedactionMode = 'pixelate' | 'solid';

interface RedactionBox {
  x: number;
  y: number;
  w: number;
  h: number;
  mode: RedactionMode;
}

interface ImageRedactorProps {
  onImageChange?: (dataUrl: string | null) => void;
}

export function ImageRedactor({ onImageChange }: ImageRedactorProps) {
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [boxes, setBoxes] = useState<RedactionBox[]>([]);
  const [mode, setMode] = useState<RedactionMode>('pixelate');
  const [isDrawing, setIsDrawing] = useState(false);
  const [startPoint, setStartPoint] = useState<{ x: number; y: number } | null>(null);
  const [currentBox, setCurrentBox] = useState<RedactionBox | null>(null);
  const [copied, setCopied] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const onImageChangeRef = useRef(onImageChange);

  useEffect(() => {
    onImageChangeRef.current = onImageChange;
  }, [onImageChange]);

  const loadImageFile = (file: File) => {
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result;
      if (typeof result === 'string') {
        setBoxes([]);
        setCurrentBox(null);
        setImageSrc(result);
      }
    };
    reader.readAsDataURL(file);
  };

  // Escuta Ctrl+V global para colar prints direto na ferramenta
  useEffect(() => {
    const handlePaste = (event: ClipboardEvent) => {
      const items = event.clipboardData?.items;
      if (!items) return;

      for (const item of items) {
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) {
            event.preventDefault();
            loadImageFile(file);
            break;
          }
        }
      }
    };

    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, []);

  const drawRedactionBox = (
    ctx: CanvasRenderingContext2D,
    img: HTMLImageElement,
    box: RedactionBox
  ) => {
    const x = Math.round(box.x);
    const y = Math.round(box.y);
    const w = Math.round(box.w);
    const h = Math.round(box.h);
    if (w <= 0 || h <= 0) return;

    if (box.mode === 'solid') {
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(x, y, w, h);
      return;
    }

    // Efeito pixelado real (impossível reverter depois de salvo)
    const pixelSize = Math.max(8, Math.round(Math.min(img.naturalWidth, img.naturalHeight) / 70));
    const tempCanvas = document.createElement('canvas');
    const scaledW = Math.max(1, Math.ceil(w / pixelSize));
    const scaledH = Math.max(1, Math.ceil(h / pixelSize));
    tempCanvas.width = scaledW;
    tempCanvas.height = scaledH;

    const tempCtx = tempCanvas.getContext('2d');
    if (!tempCtx) return;

    tempCtx.imageSmoothingEnabled = false;
    tempCtx.drawImage(img, x, y, w, h, 0, 0, scaledW, scaledH);

    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(tempCanvas, 0, 0, scaledW, scaledH, x, y, w, h);
    ctx.restore();
  };

  // Redesenha imagem + marcações sempre que mudar algo e envia versão final para o PDF
  useEffect(() => {
    if (!imageSrc) {
      onImageChangeRef.current?.(null);
      return;
    }
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const render = (img: HTMLImageElement) => {
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);

      for (const box of boxes) {
        drawRedactionBox(ctx, img, box);
      }

      if (currentBox) {
        drawRedactionBox(ctx, img, currentBox);
        ctx.save();
        ctx.strokeStyle = '#059669';
        ctx.lineWidth = Math.max(2, Math.round(canvas.width / 400));
        ctx.setLineDash([6, 4]);
        ctx.strokeRect(currentBox.x, currentBox.y, currentBox.w, currentBox.h);
        ctx.restore();
      } else {
        onImageChangeRef.current?.(canvas.toDataURL('image/png'));
      }
    };

    if (imageRef.current && imageRef.current.src === imageSrc) {
      render(imageRef.current);
      return;
    }

    const img = new Image();
    img.onload = () => {
      imageRef.current = img;
      render(img);
    };
    img.src = imageSrc;
  }, [imageSrc, boxes, currentBox]);

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    return {
      x: Math.max(0, Math.min(canvas.width, (e.clientX - rect.left) * scaleX)),
      y: Math.max(0, Math.min(canvas.height, (e.clientY - rect.top) * scaleY)),
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const point = getCanvasPoint(e);
    if (!point) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDrawing(true);
    setStartPoint(point);
    setCurrentBox({ x: point.x, y: point.y, w: 0, h: 0, mode });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !startPoint) return;
    const point = getCanvasPoint(e);
    if (!point) return;

    setCurrentBox({
      x: Math.min(startPoint.x, point.x),
      y: Math.min(startPoint.y, point.y),
      w: Math.abs(point.x - startPoint.x),
      h: Math.abs(point.y - startPoint.y),
      mode,
    });
  };

  const handlePointerUp = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    setStartPoint(null);

    if (currentBox && currentBox.w > 4 && currentBox.h > 4) {
      setBoxes((prev) => [...prev, currentBox]);
    }
    setCurrentBox(null);
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `safeflow-print-blindado-${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const handleCopyImage = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    canvas.toBlob(async (blob) => {
      if (!blob) return;
      try {
        await navigator.clipboard.write([
          new ClipboardItem({ 'image/png': blob }),
        ]);
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      } catch {
        // Caso o navegador bloqueie cópia de imagem, mantém o download como alternativa
      }
    }, 'image/png');
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            Blindar Prints e Imagens (Beta)
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Aperte <kbd className="rounded border border-slate-300 bg-slate-100 px-1.5 py-0.5 font-mono text-[11px]">Ctrl+V</kbd> para colar um print ou selecione uma imagem do computador. Nada sai do seu navegador.
          </p>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) loadImageFile(file);
            e.target.value = '';
          }}
        />

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100"
        >
          <ImagePlus className="h-3.5 w-3.5 text-emerald-600" />
          Escolher imagem
        </button>
      </div>

      {!imageSrc ? (
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="flex w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/70 px-4 py-10 text-center transition hover:border-emerald-500 hover:bg-emerald-50/40"
        >
          <ImagePlus className="h-7 w-7 text-slate-400" />
          <span className="mt-2 text-sm font-medium text-slate-700">
            Cole um print com Ctrl+V ou clique para enviar
          </span>
          <span className="mt-1 text-xs text-slate-500">
            Arraste o mouse sobre CPFs, e-mails, saldos ou rostos para pixelar ou tarjar.
          </span>
        </button>
      ) : (
        <div className="space-y-4">
          {/* Barra de ferramentas */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 p-2.5">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setMode('pixelate')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  mode === 'pixelate'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-white text-slate-600 hover:bg-slate-100'
                }`}
              >
                Pixelar
              </button>
              <button
                type="button"
                onClick={() => setMode('solid')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  mode === 'solid'
                    ? 'bg-slate-900 text-white'
                    : 'bg-white text-slate-600 hover:bg-slate-100'
                }`}
              >
                Tarja escura
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setBoxes((prev) => prev.slice(0, -1))}
                disabled={boxes.length === 0}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100 disabled:opacity-40"
              >
                <Undo2 className="h-3.5 w-3.5" />
                Desfazer
              </button>
              <button
                type="button"
                onClick={() => setBoxes([])}
                disabled={boxes.length === 0}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100 disabled:opacity-40"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Limpar
              </button>
              <button
                type="button"
                onClick={() => {
                  setImageSrc(null);
                  setBoxes([]);
                  setCurrentBox(null);
                  onImageChangeRef.current?.(null);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-white px-2.5 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remover
              </button>
            </div>
          </div>

          {/* Área de desenho */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-900/5 p-2">
            <canvas
              ref={canvasRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className="mx-auto block max-h-[480px] max-w-full cursor-crosshair touch-none rounded-lg"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-slate-500">
              {boxes.length} área(s) blindada(s) neste print • incluído no PDF
            </span>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleCopyImage}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    Imagem copiada!
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copiar imagem
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700"
              >
                <Download className="h-3.5 w-3.5" />
                Baixar PNG blindado
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}