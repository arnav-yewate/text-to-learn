function Loader({ message = "Loading..." })
{
    return (
        <div className="flex flex-col items-center justify-center
                        min-h-[70vh] gap-5">

            <div className="size-12 rounded-full
                            border-4 border-white/20
                            border-t-pink-300
                            animate-spin motion-reduce:animate-none">
            </div>

            <p className="text-xl font-serif tracking-wider
                          text-[#FFF5E9] animate-pulse
                          motion-reduce:animate-none
                          text-shadow-[0_2px_8px_#170F2B]"
               role="status">
                {message}
            </p>

        </div>
    );
}

export default Loader;