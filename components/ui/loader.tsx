import Image from "next/image";

const loader = () => {
  return (
    <div className="w-full h-screen bg-[#335E78] flex items-center justify-center"><Image src="/loader.svg" alt="loader" width={400} height={400} className="max-w-120 w-full" /></div>
  )
}

export default loader