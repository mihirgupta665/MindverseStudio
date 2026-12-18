import { useUser } from "@clerk/react";
import { useEffect, useState } from "react";
import { dummyPublishedCreationData } from "../assets/assets";

const Community = () => {

    const [creations, setCreations] = useState([])
    const user = useUser()

    const fetchCreations = async () => {
        setCreations(dummyPublishedCreationData)
    }

    useEffect(()=>{
        if(user){
            fetchCreations()
        }
    }, [user])

    return(
        <div className="flex-1 h-full flex flex-col gap-4 p-6">
            Creations
            <div className="bg-white h-full w-full rounded-xl overflow-y-scroll">
                {creations.map((creation, index) => (
                    <div key={index} className='relative group inline-block pl-3 pt-3 w-full
                    sm:max-w-1/2 lg:max-w-1/3'>
                        <img src={creation.content} alt="" className="w"/>
                    </div>
                ))}
            </div>
        </div>
    )
}

export default Community