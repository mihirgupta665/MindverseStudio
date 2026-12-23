const Footer = () => {
    return (
        <footer className="px-6 md:px-16 lg:px-24 xl:px-32 pt-8 w-full text-gray-500 mt-20">
            <div className="flex flex-col md:flex-row justify-between w-full gap-10 border-b border-gray-500/30 pb-6">
                <div className="md:max-w-96">
                    <video
                        className="w-80 h-44 object-cover"
                        src="/logo_footer_video.mp4"
                        autoPlay
                        muted
                        loop
                        playsInline
                        aria-label="Mindverse Studio animated logo"
                    />
                    <p className="mt-6 text-sm w-80">
                        Experience the power of AI with QuickAi. <br />
                        Transform your content creation with our suite of
                        premium AI tools. Write articles, generate images, and
                        enhance your workflow.
                    </p>
                </div>
                <div className="ms-0 grid min-w-0 flex-1 grid-cols-2 gap-x-4 gap-y-4 md:ms-[60px] md:gap-x-20">
                    <div>
                        <h2 className="font-semibold mb-5 text-gray-800">
                            Company
                        </h2>
                        <ul className="text-sm space-y-2">
                            <li>
                                <a href="#">Home</a>
                            </li>
                            <li>
                                <a href="#">About us</a>
                            </li>
                            <li>
                                <a href="#">Contact us</a>
                            </li>
                            <li>
                                <a href="#">Privacy policy</a>
                            </li>
                        </ul>
                    </div>
                    <div className="min-w-0">
                        <h2 className="font-semibold text-gray-800 mb-5">
                            Subscribe to our newsletter
                        </h2>
                        <p className="text-sm">
                                The latest news, articles, and resources, sent
                                to your inbox weekly.
                        </p>
                    </div>
                    <input
                        className="box-border h-10 min-w-0 w-full rounded border border-gray-500/30 px-3 text-sm placeholder-gray-500 outline-none focus:ring-2 focus:ring-indigo-600"
                        type="email"
                        placeholder="Enter your email"
                    />
                    <button className="h-10 w-full rounded bg-primary px-4 text-sm font-medium text-white transition hover:opacity-90 cursor-pointer">
                        Subscribe
                    </button>
                </div>
            </div>
            <p className="pt-4 text-center text-xs md:text-sm pb-5">
                | Copyright 2027 © Mihir &hearts; All Right Reserved.|
            </p>
        </footer>
    );
};

export default Footer;
