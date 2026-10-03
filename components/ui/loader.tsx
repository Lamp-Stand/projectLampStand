import Image from "next/image";

const loader = () => {
  return (
    <div className="flex h-screen w-full items-center justify-center bg-primary"><Image src="/loader.svg" alt="loader" width={400} height={400} className="max-w-120 w-full" /></div>
  )
}

export default loader
