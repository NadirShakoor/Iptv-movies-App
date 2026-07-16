import { useState, useEffect, useRef } from 'react';
import { X, Loader2, Maximize2, Minimize2, Volume2, VolumeX, Download, ChevronDown, Play, Pause } from 'lucide-react';

export default function VideoPlayerModal({ streamUrl, title, onClose }) {
  const [isBuffering, setIsBuffering] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [showDownloadMenu, setShowDownloadMenu] = useState(false);
  
  // Progress & Duration States
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const downloadMenuRef = useRef(null);

  // Close download dropdown if clicked outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (downloadMenuRef.current && !downloadMenuRef.current.contains(event.target)) {
        setShowDownloadMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Strict 2-second buffering delay
  useEffect(() => {
    setIsBuffering(true);
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);

    const bufferTimer = setTimeout(() => {
      setIsBuffering(false);
      if (videoRef.current) {
        videoRef.current.play()
          .then(() => setIsPlaying(true))
          .catch((err) => {
            console.warn("Autoplay policy restriction:", err);
          });
      }
    }, 2000); // 2000ms delay

    return () => clearTimeout(bufferTimer);
  }, [streamUrl]);

  // Video Time Update Listener
  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
    }
  };

  // Video Loaded Metadata Listener (To get exact video duration)
  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration || 0);
    }
  };

  // Seek Handler (Aage-peeche karne ke liye)
  const handleSeekChange = (e) => {
    const seekTo = parseFloat(e.target.value);
    if (videoRef.current) {
      videoRef.current.currentTime = seekTo;
      setCurrentTime(seekTo);
    }
  };

  // Format seconds to MM:SS format
  const formatTime = (timeInSeconds) => {
    if (isNaN(timeInSeconds)) return "0:00";
    const minutes = Math.floor(timeInSeconds / 60);
    const seconds = Math.floor(timeInSeconds % 60);
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play();
      setIsPlaying(true);
    }
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen()
        .then(() => setIsFullscreen(true))
        .catch(err => console.error("Fullscreen Request Failed:", err));
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  // Close modal on Escape key press
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleDownload = (quality) => {
    const link = document.createElement('a');
    link.href = streamUrl;
    link.download = `${title.replace(/\s+/g, '_')}_${quality}.mp4`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setShowDownloadMenu(false);
  };

  return (
    <div className="fixed inset-0 bg-slate-950/95 z-50 flex items-center justify-center p-0 sm:p-4 md:p-6 backdrop-blur-md">
      
      <div 
        ref={containerRef} 
        className="relative w-full h-full sm:h-[85vh] md:max-w-5xl md:h-[80vh] bg-black rounded-none sm:rounded-2xl overflow-hidden border border-slate-900 flex flex-col justify-between shadow-2xl"
      >
        
        {/* Top Header Bar */}
        <div className="absolute top-0 inset-x-0 p-3 sm:p-4 bg-gradient-to-b from-black/95 to-transparent flex items-center justify-between z-30 gap-4">
          <div className="max-w-[60%] sm:max-w-[70%]">
            <h3 className="text-xs sm:text-sm font-black text-white tracking-wide truncate">
              {title}
            </h3>
            <span className="text-[9px] text-emerald-400 font-mono font-bold uppercase tracking-wider block mt-0.5">
              Cinema Stream Active
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Elegant Download Dropdown */}
            <div className="relative" ref={downloadMenuRef}>
              <button 
                onClick={() => setShowDownloadMenu(!showDownloadMenu)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3 sm:py-2 bg-emerald-500 text-slate-950 rounded-xl text-[10px] sm:text-xs font-black transition-all hover:bg-emerald-400 shadow-lg shadow-emerald-500/10"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden xs:inline">Download</span>
                <ChevronDown className={`w-3 h-3 transition-transform duration-200 ${showDownloadMenu ? 'rotate-180' : ''}`} />
              </button>

              {showDownloadMenu && (
                <div className="absolute right-0 mt-2 w-36 bg-slate-900 border border-slate-800 rounded-xl shadow-xl overflow-hidden z-40 py-1">
                  <button 
                    onClick={() => handleDownload('720p')}
                    className="w-full text-left px-4 py-2 text-[11px] font-bold text-slate-200 hover:bg-slate-800 hover:text-emerald-400 transition-colors flex justify-between items-center"
                  >
                    <span>HD 720p</span>
                    <span className="text-[8px] bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded font-mono">MP4</span>
                  </button>
                  <button 
                    onClick={() => handleDownload('480p')}
                    className="w-full text-left px-4 py-2 text-[11px] font-bold text-slate-200 hover:bg-slate-800 hover:text-emerald-400 transition-colors flex justify-between items-center"
                  >
                    <span>SD 480p</span>
                    <span className="text-[8px] bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded font-mono">MP4</span>
                  </button>
                </div>
              )}
            </div>

            {/* Close Button */}
            <button 
              onClick={onClose}
              className="p-1.5 sm:p-2 bg-slate-900/80 hover:bg-slate-800 border border-slate-800/80 rounded-xl text-slate-400 hover:text-white transition-all"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 2 Seconds Premium Buffering Overlay */}
        {isBuffering && (
          <div className="absolute inset-0 bg-slate-950/98 flex flex-col items-center justify-center gap-3 z-20">
            <div className="relative flex items-center justify-center">
              <Loader2 className="w-12 h-12 text-emerald-500 animate-spin" />
              <span className="absolute text-[11px] text-emerald-400 font-mono font-black">2s</span>
            </div>
            <div className="text-center">
              <p className="text-xs text-slate-300 font-black uppercase tracking-widest animate-pulse">
                Buffering Stream...
              </p>
              <span className="text-[9px] text-slate-500 block mt-1">Pre-loading network chunks for fluid playback</span>
            </div>
          </div>
        )}

        {/* HTML5 Video Screen Canvas */}
        <div 
          className="flex-1 w-full h-full flex items-center justify-center bg-black relative cursor-pointer"
          onClick={togglePlay}
        >
          <video
            ref={videoRef}
            src={streamUrl}
            className="w-full h-full object-contain"
            controls={false}
            autoPlay={false}
            muted={isMuted}
            playsInline
            onTimeUpdate={handleTimeUpdate}
            onLoadedMetadata={handleLoadedMetadata}
          />
        </div>

        {/* Bottom Panel (Progress Seekbar + Action Controls) */}
        <div className="absolute bottom-0 inset-x-0 p-4 bg-gradient-to-t from-black/95 via-black/70 to-transparent flex flex-col gap-3 z-10">
          
          {/* Interactive Progress Seekbar (Neeche wali Patti) */}
          <div className="flex items-center gap-3 w-full group">
            {/* Current Timestamp */}
            <span className="text-[10px] font-mono text-slate-300 font-bold select-none shrink-0">
              {formatTime(currentTime)}
            </span>

            {/* Slider Input track */}
            <div className="relative flex-1 flex items-center">
              <input
                type="range"
                min="0"
                max={duration || 100}
                value={currentTime}
                onChange={handleSeekChange}
                className="w-full h-1 sm:h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500 hover:accent-emerald-400 outline-none transition-all"
                style={{
                  background: `linear-gradient(to right, #10b981 0%, #10b981 ${((currentTime / (duration || 1)) * 100)}%, #1e293b ${((currentTime / (duration || 1)) * 100)}%, #1e293b 100%)`
                }}
              />
            </div>

            {/* Total Duration Timestamp */}
            <span className="text-[10px] font-mono text-slate-400 font-bold select-none shrink-0">
              {formatTime(duration)}
            </span>
          </div>

          {/* Buttons Navigation Deck */}
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center gap-3">
              {/* Play/Pause Button */}
              <button 
                onClick={togglePlay}
                className="p-2.5 bg-emerald-500 text-slate-950 hover:bg-emerald-400 rounded-xl transition-all active:scale-95 shadow-md shadow-emerald-500/10"
                title={isPlaying ? "Pause" : "Play"}
              >
                {isPlaying ? <Pause className="w-4 h-4 fill-slate-950 text-slate-950" /> : <Play className="w-4 h-4 fill-slate-950 text-slate-950" />}
              </button>

              {/* Mute Button */}
              <button 
                onClick={toggleMute}
                className="p-2.5 bg-slate-900/80 hover:bg-slate-800 border border-slate-800/50 rounded-xl text-white transition-all active:scale-95"
                title={isMuted ? "Unmute" : "Mute"}
              >
                {isMuted ? <VolumeX className="w-4 h-4 text-red-400 animate-pulse" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
              </button>
            </div>

            {/* Fullscreen Button */}
            <button 
              onClick={toggleFullscreen}
              className="p-2.5 bg-slate-900/80 hover:bg-slate-800 border border-slate-800/50 rounded-xl text-white transition-all active:scale-95"
              title="Toggle Fullscreen"
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
          </div>

        </div>

      </div>
    </div>
  );
}