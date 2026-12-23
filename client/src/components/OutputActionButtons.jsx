import { Copy, Download } from "lucide-react";
import { toast } from "react-toastify";

export const ImageDownloadButton = ({ src, filename = "mindverse-image" }) => {
    if (!src) return null

    const downloadUrl = src.includes("/image/upload/")
        ? src.replace("/image/upload/", "/image/upload/fl_attachment/")
        : src

    return (
        <a
            href={downloadUrl}
            download={filename}
            title="Download image"
            aria-label="Download image"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-white text-slate-500 transition hover:border-violet-200 hover:bg-violet-50 hover:text-violet-700"
        >
            <Download className="h-4 w-4" />
        </a>
    )
}

export const CopyTextButton = ({ text }) => {
    if (!text) return null

    const copyText = async (event) => {
        event.stopPropagation()
        try {
            await navigator.clipboard.writeText(text)
            toast.success("Text copied")
        } catch {
            toast.error("Could not copy text. Please try again.")
        }
    }

    return (
        <button
            type="button"
            onClick={copyText}
            title="Copy text"
            aria-label="Copy text"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-white text-slate-500 transition hover:border-violet-200 hover:bg-violet-50 hover:text-violet-700"
        >
            <Copy className="h-4 w-4" />
        </button>
    )
}
