export default function DemoPage() {
  return (
    <div className="min-h-screen flex justify-center items-center p-10">
      <div className="w-full max-w-4xl">
        <h1 className="text-3xl font-bold mb-6 text-center">
          GENSEC Demo Walkthrough
        </h1>

        <video
          controls
          className="w-full rounded-xl border shadow"
        >
          <source src="/demo-video.mp4" type="video/mp4" />
        </video>
      </div>
    </div>
  )
}