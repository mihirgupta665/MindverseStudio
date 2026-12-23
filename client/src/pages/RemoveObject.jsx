import { useAuth } from "@clerk/react";
import axios from "axios";
import { Scissors, Sparkles } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { ImageDownloadButton } from "../components/OutputActionButtons";


axios.defaults.baseURL =  import.meta.env.VITE_BASE_URL;

const RemoveObject = () => {

    const [input, setInput] = useState(null)
    const [object, setObject] = useState("")

    const [loading, setLoading] = useState(false)
    const [content, setContent] = useState('')
    const [imageRetryCount, setImageRetryCount] = useState(0)
    const [retryingImage, setRetryingImage] = useState(false)
    const [imageLoaded, setImageLoaded] = useState(false)

    const imagePreview = useMemo(
        () => input ? URL.createObjectURL(input) : null,
        [input]
    )

    useEffect(() => {
        return () => {
            if (imagePreview) URL.revokeObjectURL(imagePreview)
        }
    }, [imagePreview])

    const { getToken } = useAuth()

    useEffect(() => {
        if (!retryingImage) return

        const timeoutId = window.setTimeout(() => {
            setRetryingImage(false)
            setImageRetryCount((count) => count + 1)
        }, 3000)

        return () => window.clearTimeout(timeoutId)
    }, [retryingImage])

    const onSubmitHandler = async (e) => {
        e.preventDefault();

        try {
            setLoading(true)

            if (object.trim().split(/\s+/).length > 1) {
                toast("Please enter only one object name")
                return
            }

            const formData = new FormData()
            formData.append("image", input)
            formData.append("object", object)

            const { data } = await axios.post("/api/ai/remove-image-object", formData,
                { headers: { Authorization: `Bearer ${await getToken()}` } })

            if (data.success) {
                setContent(data.content)
                setImageRetryCount(0)
                setRetryingImage(false)
                setImageLoaded(false)
                toast.success(`${object} removed`);
            }
            else {
                toast.error(data.message)
            } 

        }
        catch (error) {
            toast.error(error.message)
        }
        finally {
            setLoading(false)
        }

    }

    return (
        <div className='h-full overflow-y-scroll p-6 flex items-start flex-wrap gap-4
        text-slate-700'>
            {/* left col */}
            <form onSubmit={onSubmitHandler} className='w-full max-w-lg p-4 bg-white rounded-lg border border-gray-200'>
                <div className="flex items-center gap-3">
                    <Sparkles className="w-6 text-[#4A7AFF]" />
                    <h1 className="text-xl font-semibold">Object Removal</h1>
                </div>

                <p className="mt-6 text-sm font-medium">Upload Image</p>
                <input onChange={(e) => {
                    setInput(e.target.files?.[0] || null)
                    setContent('')
                    setImageLoaded(false)
                    setImageRetryCount(0)
                    setRetryingImage(false)
                }} type="file"
                    accept="image/*" className="w-full p-2 px-3 mt-2 outline-none text-sm rounded-md 
                border border-gray-300 text-gray-600 cursor-pointer"  required />

                {imagePreview && (
                    <div className="mt-4 rounded-lg border border-gray-200 bg-slate-50 p-3">
                        <p className="mb-2 text-xs font-medium text-slate-500">Original image preview</p>
                        <img src={imagePreview} alt="Selected image preview" className="max-h-64 w-full rounded-md object-contain" />
                    </div>
                )}

                <p className="mt-6 text-sm font-medium">Describe Object name to remove</p>
                <textarea onChange={(e) => setObject(e.target.value)} value={object} rows={4} className="w-full p-2 px-3 mt-2 outline-none text-sm 
                rounded-md border border-gray-300 " placeholder="e.g., watch or spoon, Only single object name" required />


                <button disabled={loading} className='w-full flex justify-center items-center gap-2
                bg-gradient-to-r from-[#417DF6] to-[#8E37EB] text-white px-4 py-2 mt-4 
                text-sm rounded-lg cursor-pointer'>
                    {
                        loading ? <span className="w-4 h-4 my-1 rounded-full border-2 
                        border-t-transparent animate-spin"></span>
                        : <Scissors className="w-5" />
                    }
                    
                    Remove Object
                </button>

            </form>

            {/* Right Col */}
            <div className='w-full max-w-lg p-4 bg-white rounded-lg flex flex-col border
            border-gray-200 min-h-96'>
                <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <Scissors className="w-5 h-5 text-[#4A7AFF]" />
                        <h1 className="text-xl font-semibold">Processed Image</h1>
                    </div>
                    <ImageDownloadButton src={content} filename="mindverse-object-removed" />
                </div>
                {
                    !content ? (
                        <div className="flex-1 flex justify-center items-center">
                            <div className="text-sm flex flex-col items-center gap-5 text-gray-400">
                                <Scissors className="w-8 h-9" />
                                <p>Upload an image and click "Remove Object" to get started</p>
                            </div>
                        </div>
                    )
                    :(
                        <img
                            key={`${content}-${imageRetryCount}`}
                            src={content}
                            alt="image without object"
                            className={`mt-3 w-full h-full${imageLoaded ? "" : " hidden"}`}
                            onLoad={() => {
                                setImageLoaded(true)
                                setRetryingImage(false)
                            }}
                            onError={() => {
                                setImageLoaded(false)
                                if (imageRetryCount < 5) {
                                    setRetryingImage(true)
                                } else {
                                    setRetryingImage(false)
                                    toast.error("The processed image is still being prepared. Please try again shortly.")
                                }
                            }}
                        />
                    )
                }
                {content && !imageLoaded && (
                    <div className="flex flex-1 flex-col items-center justify-center gap-3 text-sm text-gray-400">
                        <span className="h-8 w-8 animate-spin rounded-full border-4 border-[#4A7AFF] border-t-transparent" />
                        <p>Preparing your processed image…</p>
                    </div>
                )}
                
                
            </div>
        </div>
    )
}

export default RemoveObject
