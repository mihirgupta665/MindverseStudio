import { useAuth, useUser } from "@clerk/react";
import { useEffect, useState } from "react";
import { dummyPublishedCreationData } from "../assets/assets";
import { Heart } from "lucide-react";
import axios from "axios";
import { toast } from "react-toastify";
import { data } from "react-router-dom";


axios.defaults.baseURL = import.meta.env.VITE_BASE_URL

const Community = () => {

    const [creations, setCreations] = useState([])
    const {user} = useUser()

    const [loading, setLoading] = useState(true)
    const {getToken} = useAuth()

    const fetchCreations = async () => {
        try {

            const {data} = await axios.get("/api/user/get-published-creations", {
                headers : { Authorization : `Bearer ${await getToken()}` }
            })
            
            if(data.success){
                setCreations(data.creations)
            }
            else{
                toast.error(data.message)
            }
        }
        catch (error) {
            toast.error(data.message)
        }

        setLoading(false)

    }

    const imageLikeToggle = async (id) => {
        try {
        
            const { data } = await axios.post("/api/user/toggle-like-creation", {id}, {
                headers: { Authorization: `Bearer ${await getToken()}` }
            })

            if(data.success){
                toast.success(data.message)
                await fetchCreations()
            }
            else{
                toast.error(data.message)
            }
        }
        catch (error) {
            toast.error(error.message)
        }
    }

    useEffect(()=>{
        if(user){
            fetchCreations()
        }
    }, [user])

    

    return !loading ? (
        <div className="flex-1 h-full flex flex-col gap-4 p-6">
            <h1 className="inline-flex w-fit items-center rounded-xl border border-violet-100 bg-gradient-to-r from-violet-50 to-fuchsia-50 px-5 py-2.5 text-lg font-semibold tracking-tight text-slate-800 shadow-sm shadow-violet-100/70">
                Creations
            </h1>
            <div className="bg-white h-full w-full rounded-xl overflow-y-scroll">
                {creations.map((creation, index) => (
                    <div key={index} className='community-creation-card relative group inline-block pl-3 pt-3 w-full
                    sm:max-w-1/2 lg:max-w-1/3'>
                        <img src={creation.content} alt="" className="w-full h-full object-cover rounded-lg"/>
                        <div className='absolute bottom-0 top-0 right-0 left-3 flex items-end justify-end gap-2 rounded-lg p-3 text-white transition-colors duration-300 group-hover:justify-between group-hover:bg-gradient-to-t group-hover:from-black/85 group-hover:via-black/25 group-hover:to-transparent'>
                            <p className="hidden min-w-0 max-w-[calc(100%-3.25rem)] text-sm font-medium leading-relaxed tracking-[0.01em] [text-shadow:0_1px_8px_rgba(0,0,0,0.45)] line-clamp-4 group-hover:block">
                                {creation.prompt}
                            </p>
                            <div className="flex shrink-0 items-center gap-1 rounded-full bg-black/20 px-2.5 py-1 text-sm font-medium backdrop-blur-sm">
                                <p>{creation.likes.length}</p>
                                <Heart onClick={() => imageLikeToggle(creation.id)} className={`min-w-5 h-5 hover:scale-110 cursor-pointer
                                ${creation.likes.includes(user.id) ? 'fill-red-500 text-red-600' :
                                'text-white'} `}/>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    ) 
    : (
            <div className="flex justify-center items-center h-full">
                <span className='w-10 h-10 my-1 rounded-full border-3
                border-primary border-t-transparent animate-spin'></span>
            </div>
    )
}

export default Community
