import { useEffect, useRef } from "react";
import { FiDownload } from "react-icons/fi";
import { Modal } from "./Modal";

interface PdfPreviewModalProps {
  title: string;
  file: Blob;
  filename: string;
  onClose: () => void;
}

export function PdfPreviewModal({
  title,
  file,
  filename,
  onClose,
}: PdfPreviewModalProps) {
  const previewRef = useRef<HTMLIFrameElement>(null);
  const downloadRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const url = URL.createObjectURL(file);
    const preview = previewRef.current;
    const download = downloadRef.current;

    if (preview) preview.src = url;
    if (download) download.href = url;

    return () => {
      URL.revokeObjectURL(url);
      preview?.removeAttribute("src");
      download?.removeAttribute("href");
    };
  }, [file]);

  return (
    <Modal title={title} onClose={onClose} size="wide">
      <div className="flex flex-col gap-4">
        <iframe
          ref={previewRef}
          className="h-[65dvh] min-h-80 w-full rounded-lg border border-border bg-white"
          title={`${title} PDF preview`}
        />

        <div className="flex justify-end">
          <a
            ref={downloadRef}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-brand px-5 py-2.5 text-xs font-semibold text-on-brand shadow-sm transition duration-150 ease-in-out hover:bg-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 sm:text-sm"
            download={filename}
          >
            <FiDownload aria-hidden="true" className="h-4 w-4" />
            Download
          </a>
        </div>
      </div>
    </Modal>
  );
}
