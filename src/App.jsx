import { useState, useEffect, useCallback } from 'react';
import XtreamLogin from './components/XtreamLogin';
import Sidebar from './components/Sidebar';
import ContentGrid from './components/ContentGrid';
import VideoPlayerModal from './components/VideoPlayerModal';

export default function App() {
  const [credentials, setCredentials] = useState(null);
  
  // Kept only movies data states
  const [movies, setMovies] = useState([]);
  const [movieCategories, setMovieCategories] = useState([]);
  
  const [activePlayStream, setActivePlayStream] = useState(null);
  const [loginError, setLoginError] = useState('');
  const [loading, setLoading] = useState(false);

  // High-Speed Handshake (Loads only Movies & Movie Categories in Parallel)
  const fetchXtreamData = useCallback(async (creds) => {
    setLoading(true);
    setLoginError('');
    const { url, username, password } = creds;

    try {
      // Parallel requests optimized purely for Movies
      const [movieCatRes, moviesRes] = await Promise.all([
        fetch(`${url}/player_api.php?username=${username}&password=${password}&action=get_vod_categories`),
        fetch(`${url}/player_api.php?username=${username}&password=${password}&action=get_vod_streams`)
      ]);

      const [movieCatData, moviesData] = await Promise.all([
        movieCatRes.json(),
        moviesRes.json()
      ]);

      // Secure state populations
      setMovieCategories(Array.isArray(movieCatData) ? movieCatData : []);
      setMovies(Array.isArray(moviesData) ? moviesData : []);

      // Secure local session saving
      localStorage.setItem('iptv_credentials', JSON.stringify(creds));
      setCredentials(creds);
    } catch (err) {
      console.error("Xtream IPTV Sync Crash:", err);
      setLoginError("Connection failed. Please check credentials or portal server status.");
      localStorage.removeItem('iptv_credentials');
      setCredentials(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const savedSession = localStorage.getItem('iptv_credentials');
    if (savedSession) {
      fetchXtreamData(JSON.parse(savedSession));
    }
  }, [fetchXtreamData]);

  const handleLogin = (creds) => {
    fetchXtreamData(creds);
  };

  const handleLogout = () => {
    localStorage.removeItem('iptv_credentials');
    setCredentials(null);
    setMovies([]);
    setMovieCategories([]);
    setActivePlayStream(null);
  };

  // Direct Movie Stream Address Resolver (Handles container extensions dynamically)
  const playSelectedStream = (item) => {
    if (!credentials) return;
    const { url, username, password } = credentials;
    const ext = item.container_extension || 'mp4';
    
    const streamUrlPath = `${url}/movie/${username}/${password}/${item.stream_id}.${ext}`;

    setActivePlayStream({
      url: streamUrlPath,
      title: item.name || "Selected Movie"
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col justify-center items-center text-slate-200">
        <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-xs uppercase tracking-widest font-black text-emerald-400">Syncing Media Servers...</p>
        <p className="text-[10px] text-slate-500 mt-1">Indexing Cinema Movies and Categories</p>
      </div>
    );
  }

  if (!credentials) {
    return <XtreamLogin onLogin={handleLogin} error={loginError} />;
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col md:flex-row overflow-hidden relative">
      {/* Sidebar with only Movie scope */}
      <Sidebar 
        activeTab="movies" 
        setActiveTab={() => {}} // No-op because activeTab is fixed to movies now
        onLogout={handleLogout} 
        userInfo={credentials} 
      />

      {/* Main Grid Frame containing only VOD content */}
      <main className="flex-1 overflow-y-auto pb-20 md:pb-0">
        <ContentGrid 
          key="movies" 
          items={movies} 
          categories={movieCategories}
          onSelectStream={playSelectedStream}
        />
      </main>

      {/* Advanced Zero-Lag Video Player Engine */}
      {activePlayStream && (
        <VideoPlayerModal 
          streamUrl={activePlayStream.url}
          title={activePlayStream.title}
          onClose={() => setActivePlayStream(null)}
        />
      )}
    </div>
  );
}