import { useNavigate } from "react-router-dom";
import { AiToolsData } from "../assets/assets";
import { useUser } from "@clerk/react";

const AiTools = () => {

    const navigate = useNavigate()
    const user = useUser()

    return (
        <div className="px-4 sm:px-20 xl:px-32 mt-[-65px] mb-24">
            <div className="text-center">
                <h2 className="text-black-700 text-[42px] font-semibold">
                    Powerful AI Tools
                </h2>
                <p className="text-gray-800 max-w-lg mx-auto">
                    Everything you need to create, enhance, and optimize your
                    content with cutting-edge AI technology.
                </p>
            </div>

            <div className="flex flex-wrap mt-10 justify-center">
                {AiToolsData.map((tool, index) => (
                    <div
                        key={index}
                        className="p-8 m-4 max-w-xs rounded-lg bg-[#FDFDFE]
                        shadow-lg border border-gray-100 hover:-translate-y-1 transition-all
                        duration-300 cursor-pointer"
                        onClick={() => user && navigate(tool.path) }
                    >
                        <tool.Icon className="w-12 h-12 p-3 text-white rounded-xl" style = 
                        {{background: `linear-gradient(to bottom, ${tool.bg.from}, ${tool.bg.to})`}} />
                        <h3 className="mt-6 mb-3 text-lg font-semibold">{tool.title}</h3>
                        <p className="text-gray-400 text-sm max-w-[95%]">{tool.description}</p>


                    </div>
                ))}
            </div>

            <div className="relative isolate mx-auto mt-12 max-w-5xl overflow-hidden rounded-3xl border border-violet-100 bg-gradient-to-br from-violet-50 via-white to-fuchsia-50 px-6 py-12 text-center shadow-[0_18px_50px_rgba(91,33,182,0.08)] sm:px-12 sm:py-14">
                <div className="pointer-events-none absolute -right-16 -top-24 -z-10 h-64 w-64 rounded-full bg-violet-200/40 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-28 -left-12 -z-10 h-64 w-64 rounded-full bg-fuchsia-200/40 blur-3xl" />
                <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-violet-600">
                    Your next idea starts here
                </p>
                <h3 className="mx-auto max-w-2xl text-3xl font-semibold tracking-tight text-slate-800 sm:text-4xl">
                    Ready to make something amazing?
                </h3>
                <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-slate-500 sm:text-base">
                    Pick a tool, bring your idea, and let AI help you create.
                </p>
                <button
                    onClick={() => navigate("/ai")}
                    className="mt-7 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-500 px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-violet-500/25 transition duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-violet-500/30 active:translate-y-0 cursor-pointer"
                >
                    Start Creating Now
                </button>
            </div>
        </div>
    );
};

export default AiTools;
