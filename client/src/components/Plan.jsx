
import {PricingTable} from "@clerk/react"

const Plan = () => {
    return (
        <div className="z-20 mx-auto my-14 w-full max-w-6xl px-4 sm:my-24 sm:px-6">
            <div className="text-center" >
                <h2 className="text-slate-700 text-3xl font-semibold leading-tight sm:text-[42px]">Choose Your Plan</h2>
                <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-gray-500 sm:text-base">Start for free and scale up as you grow. Find the
                perfect plan for your content creation needs .</p>
            </div>
            <div className="mx-auto mt-10 w-full min-w-0 sm:mt-14">
                <PricingTable />
            </div>
        </div>
    )
};

export default Plan;
