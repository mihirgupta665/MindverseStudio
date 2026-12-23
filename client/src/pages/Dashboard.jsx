import { useEffect, useState } from "react";
import { dummyCreationData } from "../assets/assets";
import { ArrowRight, Gem, Image, PenLine, Sparkles } from "lucide-react";
import { Show, useAuth } from "@clerk/react";
import CreationItem from "../components/CreationItem";
import { Link } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";

axios.defaults.baseURL = import.meta.env.VITE_BASE_URL;

const Dashboard = () => {

    const [creations, setCreations] = useState([])
    const [loading, setLoading] = useState(true)
    const { getToken } = useAuth()

    const getDashboardData = async () => {
        
        try {
            
            const {data} = await axios.get("/api/user/get-user-creations", {
                headers : {Authorization: `Bearer ${await getToken()}`}
            })

            if(data.success){
                setCreations(data.creations)
            }
            else{
                toast.error(data.message)
            }

        }
        catch (error) {
            toast.error(error.message)
        }

        setLoading(false)

    }

    useEffect(() => {
        getDashboardData()
    }, [])

    return (
        <div className="h-full overflow-y-scroll p-6">
            <div className="flex justify-start gap-4 flex-wrap">
                {/* Total creation card */}
                <div className='flex justify-between items-center w-72 p-4 px-6 bg-white
                rounded-xl border border-gray-200'>
                    <div className="text-slate-600">
                        <p className="text-sm">Total Creations</p>
                        <h2 className="text-xl font-semibold">{creations.length}</h2>
                    </div>
                    <div className='w-10 h-10 rounded-lg bg-gradient-to-br from-[#3588F2]
                    to-[#0BB0D7] text-white flex justify-center items-center'>
                        <Sparkles className="w-5 text-white" />
                    </div>
                </div>

                {/* Active Plan card */}
                <div className='flex justify-between items-center w-72 p-4 px-6 bg-white
                rounded-xl border border-gray-200'>
                    <div className="text-slate-600">
                        <p className="text-sm">Active Plan</p>
                        <h2 className="text-xl font-semibold">
                            <Show when={{ plan: "premium" }} fallback="Free"> Premium </Show>
                        </h2>
                    </div>
                    <div className='w-10 h-10 rounded-lg bg-gradient-to-br from-[#FF61C5]
                    to-[#9E53EE] text-white flex justify-center items-center'>
                        <Gem className="w-5 text-white" />
                    </div>
                </div>

            </div>

            {
                loading ? (
                    <div className="flex justify-center items-center h-3/4">
                        <div className="animate-spin rounded-full h-11 w-11 border-3
                        border-purple-500 border-t-transparent"></div>
                    </div>
                )
                :(
                    <div className="space-y-3">
                        <p className="mt-6 mb-4 font-medium text-slate-700">Recent Creations</p>
                        {creations.length > 0 ? (
                            creations.map((item) => <CreationItem key={item.id} item={item} />)
                        ) : (
                            <section className="relative isolate flex min-h-[380px] w-full flex-col items-center justify-center overflow-hidden rounded-2xl border border-violet-100 bg-gradient-to-br from-white via-violet-50/70 to-fuchsia-50/70 px-5 py-12 text-center shadow-sm sm:min-h-[430px] sm:px-10">
                                <div className="pointer-events-none absolute -left-20 -top-24 -z-10 h-64 w-64 rounded-full bg-violet-200/40 blur-3xl" />
                                <div className="pointer-events-none absolute -bottom-28 -right-12 -z-10 h-64 w-64 rounded-full bg-fuchsia-200/40 blur-3xl" />

                                <div className="empty-creation-float mb-6 flex h-20 w-20 items-center justify-center rounded-3xl border border-white bg-white/90 text-violet-600 shadow-lg shadow-violet-200/50">
                                    <Sparkles className="h-9 w-9" strokeWidth={1.7} />
                                </div>
                                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.22em] text-violet-500">
                                    A blank canvas, full of possibility
                                </p>
                                <h2 className="empty-creation-title bg-gradient-to-r from-[#5044E5] via-[#8E37EB] to-[#C341F6] bg-clip-text text-3xl font-semibold tracking-tight text-transparent sm:text-4xl">
                                    Your first creation starts here
                                </h2>
                                <p className="mt-3 max-w-lg text-sm leading-6 text-slate-500 sm:text-base">
                                    Turn an idea into an article, a title, or an image. Your creations will find a home here.
                                </p>
                                <div className="mt-7 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row">
                                    <Link
                                        to="/ai/write-article"
                                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-500 px-5 py-3 text-sm font-semibold text-white shadow-md shadow-violet-500/20 transition duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-violet-500/25 sm:w-auto"
                                    >
                                        <PenLine className="h-4 w-4" />
                                        Create your first piece
                                        <ArrowRight className="h-4 w-4" />
                                    </Link>
                                    <Link
                                        to="/ai/generate-images"
                                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-violet-200 bg-white/80 px-5 py-3 text-sm font-medium text-violet-700 transition hover:border-violet-300 hover:bg-white sm:w-auto"
                                    >
                                        <Image className="h-4 w-4" />
                                        Make an image
                                    </Link>
                                </div>
                            </section>
                        )}
                    </div>
                )
            }

            

        </div>
    )
}

export default Dashboard
