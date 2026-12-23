import { useState } from "react";
import Markdown from "react-markdown"
import { CopyTextButton } from "./OutputActionButtons";

const CreationItem = ({item}) => {

    const [expanded, setExpanded] = useState(false)

  return (
    <div onClick={() => setExpanded(!expanded)} className="max-w-5xl cursor-pointer rounded-xl border border-gray-200 bg-white p-4 text-sm transition duration-200 hover:border-violet-200 hover:shadow-md">
        <div className="flex justify-between items-center gap-4">
            <div className="min-w-0">
                <h2 className="line-clamp-2 font-medium leading-relaxed text-slate-800">{item.prompt}</h2>
                <p className="mt-1 text-xs font-medium tracking-wide text-slate-400">
                    {item.type} <span className="px-1">·</span> {new Date(item.created_at).toLocaleDateString()}
                </p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
                {expanded && item.type !== "image" && <CopyTextButton text={item.content} />}
                <button className='rounded-full border border-violet-100 bg-violet-50 px-3 py-1 text-xs font-medium capitalize text-violet-700'>
                    {item.type}
                </button>
            </div>
        </div>
        {
            expanded && (
                <div>
                    {item.type === "image" ? (
                        <div>
                            <img src={item.content} alt="image" className="mt-3 w-full max-w-md" />
                        </div>
                    ) : (
                        <div className="mt-3 h-full overflow-y-scroll text-sm text-slate-700">
                            <div className="reset-tw">
                                    <Markdown>{item.content}</Markdown>
                            </div>
                        </div>
                    )}
                </div>
            )
        }
    </div>
  )
}

export default CreationItem
