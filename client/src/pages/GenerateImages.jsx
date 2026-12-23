import { Image, Sparkles, Upload, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import { useAuth } from "@clerk/react";
import { toast } from "react-toastify";
import { ImageDownloadButton } from "../components/OutputActionButtons";

axios.defaults.baseURL = import.meta.env.VITE_BASE_URL

const GenerateImages = () => {

    const imageStyle = ['Realistic', 'Ghibli style', 'Anime style', 'Cartoon style',
        'Fantasy style', 'Realistic style', '3D style', 'Portrait style']

    const [selectedStyle, setSelectedStyle] = useState(imageStyle[0])
    const [input, setInput] = useState("")
    const [referenceImage, setReferenceImage] = useState(null)
    const imageInputRef = useRef(null)
    const [publish, setPublish] = useState(false)

    const [loading, setLoading] = useState(false)
    const [content, setContent] = useState('')

    const referencePreview = useMemo(
        () => referenceImage ? URL.createObjectURL(referenceImage) : null,
        [referenceImage]
    )

    useEffect(() => {
        return () => {
            if (referencePreview) URL.revokeObjectURL(referencePreview)
        }
    }, [referencePreview])

    const { getToken } = useAuth()  

    const onSubmitHandler = async (e) => {
        e.preventDefault();

        try {
            
            setLoading(true)

            const prompt = referenceImage
                ? `Edit the provided image according to these instructions: ${input}. Apply the ${selectedStyle} style while preserving the important subjects and composition unless the instructions say otherwise.`
                : `Generate an image of ${input} in the style ${selectedStyle}`
            const formData = new FormData()
            formData.append("prompt", prompt)
            formData.append("publish", String(publish))
            if (referenceImage) formData.append("image", referenceImage)

            const { data } = await axios.post("/api/ai/generate-image", formData,
                { headers: { Authorization: `Bearer ${await getToken()}` } })

            if (data.success) {
                setContent(data.content)
                toast.success("Image Generated");
            }
            else {
                toast.error(data.message)
            }

        }
        catch (error) {
            toast.error(error.response?.data?.message || error.message || "Image generation failed")
        } finally {
            setLoading(false)
        }

    }

    return (
        <div className='h-full overflow-y-scroll p-6 flex items-start flex-wrap gap-4
        text-slate-700'>
            {/* left col */}
            <form onSubmit={onSubmitHandler} className='w-full max-w-lg p-4 bg-white rounded-lg border border-gray-200'>
                <div className="flex items-center gap-3">
                    <Sparkles className="w-6 text-[#00AD25]" />
                    <h1 className="text-xl font-semibold">AI Image Generator</h1>
                </div>

                <p className="mt-6 text-sm font-medium">
                    {referenceImage ? "Describe the changes" : "Describe Your Image"}
                </p>
                <textarea
                    onChange={(e) => setInput(e.target.value)}
                    value={input}
                    maxLength={1800}
                    rows={4}
                    className="mt-2 w-full rounded-md border border-gray-300 p-2 px-3 text-sm outline-none"
                    placeholder={referenceImage ? "Describe how you'd like to edit the uploaded image" : "Describe your image and creativity"}
                    required
                />

                <div className="mt-4">
                    <p className="text-sm font-medium">Edit an image <span className="font-normal text-gray-400">(optional)</span></p>
                    <div className="mt-2 flex items-center gap-2">
                        <label className="flex min-h-12 min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-md border border-dashed border-gray-300 px-3 py-2 text-sm text-gray-500 transition hover:border-green-500 hover:bg-green-50/50">
                            <Upload className="h-4 w-4 shrink-0 text-green-600" />
                            <span className="min-w-0 flex-1 truncate">{referenceImage ? referenceImage.name : "Choose a JPG, PNG, or WebP image"}</span>
                            <input
                                ref={imageInputRef}
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                className="sr-only"
                                onChange={(event) => {
                                    const file = event.target.files?.[0]
                                    if (!file) return
                                    if (file.size > 10 * 1024 * 1024) {
                                        toast.error("Choose an image smaller than 10 MB")
                                        event.target.value = ""
                                        return
                                    }
                                    setReferenceImage(file)
                                }}
                            />
                        </label>
                        {referenceImage && (
                            <button
                                type="button"
                                aria-label="Remove selected image"
                                onClick={() => {
                                    setReferenceImage(null)
                                    if (imageInputRef.current) imageInputRef.current.value = ""
                                }}
                                className="shrink-0 rounded p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        )}
                    </div>
                    {referencePreview && (
                        <div className="mt-3 rounded-lg border border-gray-200 bg-slate-50 p-3">
                            <p className="mb-2 text-xs font-medium text-slate-500">Original image preview</p>
                            <img src={referencePreview} alt="Selected image preview" className="max-h-64 w-full rounded-md object-contain" />
                        </div>
                    )}
                    <p className="mt-1 text-xs text-gray-400">{referenceImage ? "Your description will be used as edit instructions." : "Add an image to edit it with your description."}</p>
                </div>

                <p className="mt-4 text-sm font-medium">Style</p>

                <div className="mt-3 flex gap-3 flex-wrap sm:max-w-9/11">
                    {imageStyle.map((item) => (
                        <span onClick={() => setSelectedStyle(item)} className={`text-xs px-4 py-1
                        border rounded-full cursor-pointer ${selectedStyle === item ?
                                "bg-green-50 text-green-700" : "text-gray-500 border-gray-300"} `}
                            key={item}>{item}</span>
                    ) )}
                </div>

                <div className="my-6 flex items-center gap-2">
                    <label className="relative cursor-pointer">
                        <input type="checkbox" onChange={(e) => setPublish(e.target.checked)} 
                        checked={publish} className="sr-only peer" />

                        <div className="w-9 h-5 bg-slate-300 rounded-full peer-checked:bg-green-500 transition">
                        </div>

                        <span className='absolute left-1 top-1 w-3 h-3 bg-white
                        rounded-full transition peer-checked:translate-x-4'></span>
                    </label>
                    <p className="text-sm">Make this image Public</p>
                </div>

                <button disabled={loading} className='w-full flex justify-center items-center gap-2
                bg-gradient-to-r from-[#00AD25] to-[#04FF50] text-white px-4 py-2 mt-4 
                text-sm rounded-lg cursor-pointer'> 
                    {loading ? <span className="w-4 h-4 my-1 rounded-full border-2 
                        border-t-transparent animate-spin"></span> 
                        : <Image className="w-5" /> }
                    
                    Generate Image
                </button>

            </form>

            {/* Right Col */}
            <div className='w-full max-w-lg p-4 bg-white rounded-lg flex flex-col border
            border-gray-200 min-h-96'>
                <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <Image className="w-5 h-5 text-[#00AD25]" />
                        <h1 className="text-xl font-semibold">Generated Image</h1>
                    </div>
                    <ImageDownloadButton src={content} filename="mindverse-generated-image" />
                </div>
                {
                    !content ? (
                        <div className="flex-1 flex justify-center items-center">
                            <div className="text-sm flex flex-col items-center gap-5 text-gray-400">
                                <Image className="w-8 h-9" />
                                <p>Enter a topic and click "Generate Image" to get started</p>
                            </div>
                        </div>
                    )
                    : (
                        <div className="mt-3 h-full">
                            <img src={content} alt="Generated Image" className="w-full h-full" />
                        </div>
                    )
                }
                
            </div>

        </div>
    )
}

export default GenerateImages
