export default function VideoPlayer({ videoId }: { videoId: string }) {
  if (!videoId) {
    return (
      <div className="w-full aspect-video bg-black text-white flex items-center justify-center rounded-lg shadow-inner">
        <p className="text-xl opacity-70">No video ID provided</p>
      </div>
    );
  }

  return (
    <div className="w-full aspect-video rounded-lg overflow-hidden shadow-inner bg-black">
      <iframe
        width="100%"
        height="100%"
        src={`https://www.youtube.com/embed/${videoId}`}
        title="Kingsley's Corner Video"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        className="border-0"
      ></iframe>
    </div>
  );
}