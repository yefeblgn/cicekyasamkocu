import React, { useRef, useState, useEffect } from 'react';
import {
  Play, Pause, RotateCcw, RotateCw, Volume2, VolumeX,
  Maximize, Minimize, Settings, SkipForward, SkipBack
} from 'lucide-react';
import logoImg from '../assets/logo.png';
import { getImageUrl } from '../services/api';

export const CustomVideoPlayer = ({
  src,
  onNext,
  onPrev,
  hasNext = false,
  hasPrev = false,
  title = "Video Bölümü"
}) => {
  const videoRef = useRef(null);
  const containerRef = useRef(null);
  
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [showSpeedMenu, setShowSpeedMenu] = useState(false);
  
  useEffect(() => {
    let timeoutId;
    if (isPlaying && showControls) {
      timeoutId = setTimeout(() => {
        setShowControls(false);
        setShowSpeedMenu(false);
      }, 3000);
    }
    return () => clearTimeout(timeoutId);
  }, [showControls, isPlaying]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'TEXTAREA') {
        return;
      }
      
      switch (e.code) {
        case 'Space':
          e.preventDefault();
          togglePlay();
          break;
        case 'ArrowRight':
          e.preventDefault();
          skip(10);
          break;
        case 'ArrowLeft':
          e.preventDefault();
          skip(-10);
          break;
        case 'KeyF':
          e.preventDefault();
          toggleFullscreen();
          break;
        case 'ArrowUp':
          e.preventDefault();
          changeVolume(Math.min(volume + 0.1, 1));
          break;
        case 'ArrowDown':
          e.preventDefault();
          changeVolume(Math.max(volume - 0.1, 0));
          break;
        default:
          break;
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPlaying, volume]);

  const handleMouseMove = () => {
    setShowControls(true);
  };

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play().catch(err => console.log("Playback error: ", err));
      setIsPlaying(true);
    }
  };

  const handleTimeUpdate = () => {
    if (!videoRef.current) return;
    setCurrentTime(videoRef.current.currentTime);
  };

  const handleLoadedMetadata = () => {
    if (!videoRef.current) return;
    setDuration(videoRef.current.duration);
  };

  const handleVideoEnded = () => {
    setIsPlaying(false);
    if (onNext && hasNext) {
      onNext();
    }
  };

  const skip = (seconds) => {
    if (!videoRef.current) return;
    videoRef.current.currentTime += seconds;
  };

  const handleTimelineClick = (e) => {
    if (!videoRef.current) return;
    const timeline = e.currentTarget;
    const rect = timeline.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const width = rect.width;
    const newTime = (clickX / width) * duration;
    videoRef.current.currentTime = newTime;
    setCurrentTime(newTime);
  };

  const changeVolume = (val) => {
    if (!videoRef.current) return;
    const numericVal = parseFloat(val);
    setVolume(numericVal);
    videoRef.current.volume = numericVal;
    setIsMuted(numericVal === 0);
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    const nextMuteState = !isMuted;
    setIsMuted(nextMuteState);
    videoRef.current.muted = nextMuteState;
  };

  const changeSpeed = (rate) => {
    if (!videoRef.current) return;
    setPlaybackRate(rate);
    videoRef.current.playbackRate = rate;
    setShowSpeedMenu(false);
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    
    if (!isFullscreen) {
      if (containerRef.current.requestFullscreen) {
        containerRef.current.requestFullscreen();
      } else if (containerRef.current.webkitRequestFullscreen) {
        containerRef.current.webkitRequestFullscreen();
      } else if (containerRef.current.msRequestFullscreen) {
        containerRef.current.msRequestFullscreen();
      }
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      } else if (document.webkitExitFullscreen) {
        document.webkitExitFullscreen();
      } else if (document.msExitFullscreen) {
        document.msExitFullscreen();
      }
      setIsFullscreen(false);
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const formatTime = (timeInSeconds) => {
    if (isNaN(timeInSeconds)) return "00:00";
    const minutes = Math.floor(timeInSeconds / 60);
    const seconds = Math.floor(timeInSeconds % 60);
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => isPlaying && setShowControls(false)}
      style={{
        position: 'relative',
        width: '100%',
        aspectRatio: '16/9',
        background: '#000',
        borderRadius: '16px',
        overflow: 'hidden',
        boxShadow: '0 25px 60px -15px rgba(0, 0, 0, 0.9)',
        border: '1px solid rgba(255, 255, 255, 0.05)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center'
      }}
    >
      <video
        ref={videoRef}
        src={getImageUrl(src)}
        onClick={togglePlay}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={handleVideoEnded}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'contain',
          display: 'block',
          cursor: 'pointer'
        }}
      />
      
      {}
      <img
        src={logoImg}
        alt="Watermark"
        style={{
          position: 'absolute',
          bottom: showControls ? '98px' : '24px',
          right: '24px',
          height: '22px',
          width: 'auto',
          opacity: 0.6,
          pointerEvents: 'none',
          zIndex: 3,
          filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.6))',
          transition: 'bottom 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
        }}
      />
      
      {}
      {!isPlaying && (
        <div
          onClick={togglePlay}
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            background: 'radial-gradient(circle, rgba(224, 90, 143, 0.85) 0%, rgba(207, 168, 100, 0.6) 100%)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            borderRadius: '50%',
            width: '74px',
            height: '74px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            boxShadow: '0 10px 40px rgba(224, 90, 143, 0.45)',
            transition: 'transform 0.2s ease',
            color: '#fff',
            backdropFilter: 'blur(4px)',
            zIndex: 4
          }}
          onMouseEnter={(e) => e.currentTarget.style.transform = 'translate(-50%, -50%) scale(1.08)'}
          onMouseLeave={(e) => e.currentTarget.style.transform = 'translate(-50%, -50%) scale(1)'}
        >
          <Play fill="#fff" size={32} style={{ marginLeft: '4px' }} />
        </div>
      )}

      {}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          background: 'linear-gradient(to bottom, rgba(11, 9, 13, 0.9) 0%, rgba(11, 9, 13, 0.6) 60%, transparent)',
          padding: '20px 24px',
          zIndex: 4,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          opacity: showControls ? 1 : 0,
          transform: showControls ? 'translateY(0)' : 'translateY(-10px)',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          pointerEvents: showControls ? 'auto' : 'none'
        }}
      >
        <span style={{ fontSize: '1rem', fontWeight: 600, color: '#fff', textShadow: '0 2px 4px rgba(0,0,0,0.5)', fontFamily: 'inherit' }}>
          {title}
        </span>
      </div>

      {}
      <div
        style={{
          position: 'absolute',
          bottom: '16px',
          left: '16px',
          right: '16px',
          background: 'rgba(15, 11, 20, 0.65)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          padding: '14px 20px',
          borderRadius: '16px',
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
          opacity: showControls ? 1 : 0,
          transform: showControls ? 'translateY(0)' : 'translateY(10px)',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          pointerEvents: showControls ? 'auto' : 'none',
          border: '1px solid rgba(255, 255, 255, 0.04)',
          zIndex: 5
        }}
      >
        
        {}
        <div
          onClick={handleTimelineClick}
          style={{
            height: '5px',
            width: '100%',
            background: 'rgba(255, 255, 255, 0.12)',
            cursor: 'pointer',
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            borderRadius: '3px'
          }}
        >
          <div
            style={{
              height: '100%',
              background: 'linear-gradient(90deg, var(--accent-rose), var(--accent-gold))',
              position: 'relative',
              borderRadius: '3px',
              width: `${(currentTime / (duration || 1)) * 100}%`
            }}
          >
            <div
              style={{
                width: '10px',
                height: '10px',
                borderRadius: '50%',
                background: '#fff',
                position: 'absolute',
                right: '-5px',
                top: '50%',
                transform: 'translateY(-50%)',
                boxShadow: '0 0 6px var(--accent-gold)'
              }}
            />
          </div>
        </div>

        {}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          
          {}
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            {hasPrev && (
              <button
                onClick={onPrev}
                style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', opacity: 0.8, display: 'flex', alignItems: 'center' }}
                title="Önceki Bölüm"
              >
                <SkipBack size={18} />
              </button>
            )}
            
            <button
              onClick={() => skip(-10)}
              style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', opacity: 0.8, display: 'flex', alignItems: 'center' }}
              title="10 Saniye Geri"
            >
              <RotateCcw size={18} />
            </button>
            
            <button
              onClick={togglePlay}
              style={{ background: 'none', border: 'none', color: 'var(--accent-rose)', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
            >
              {isPlaying ? <Pause size={22} fill="var(--accent-rose)" /> : <Play size={22} fill="var(--accent-rose)" />}
            </button>
            
            <button
              onClick={() => skip(10)}
              style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', opacity: 0.8, display: 'flex', alignItems: 'center' }}
              title="10 Saniye İleri"
            >
              <RotateCw size={18} />
            </button>
 
            {hasNext && (
              <button
                onClick={onNext}
                style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', opacity: 0.8, display: 'flex', alignItems: 'center' }}
                title="Sonraki Bölüm"
              >
                <SkipForward size={18} />
              </button>
            )}
 
            <span style={{ fontSize: '0.78rem', color: 'rgba(255, 255, 255, 0.7)', fontFamily: 'monospace', marginLeft: '6px' }}>
              {formatTime(currentTime)} / {formatTime(duration)}
            </span>
          </div>

          {}
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            
            {}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button
                onClick={toggleMute}
                style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', opacity: 0.8, display: 'flex', alignItems: 'center' }}
              >
                {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
              </button>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={isMuted ? 0 : volume}
                onChange={(e) => changeVolume(e.target.value)}
                style={{
                  width: '60px',
                  height: '3px',
                  outline: 'none',
                  cursor: 'pointer',
                  accentColor: 'var(--accent-rose)',
                  opacity: 0.8
                }}
              />
            </div>

            {}
            <div style={{ position: 'relative' }}>
              <button
                onClick={() => setShowSpeedMenu(!showSpeedMenu)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#fff',
                  cursor: 'pointer',
                  opacity: 0.8,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  fontSize: '0.78rem',
                  fontWeight: 600
                }}
              >
                <Settings size={16} />
                <span>{playbackRate}x</span>
              </button>
 
              {showSpeedMenu && (
                <div
                  className="glass-panel"
                  style={{
                    position: 'absolute',
                    bottom: '30px',
                    right: '0',
                    background: 'rgba(19, 15, 23, 0.95)',
                    padding: '6px 0',
                    width: '74px',
                    borderRadius: '8px',
                    display: 'flex',
                    flexDirection: 'column',
                    zIndex: 10,
                    border: '1px solid rgba(255, 255, 255, 0.06)'
                  }}
                >
                  {[0.5, 1, 1.25, 1.5, 2].map((rate) => (
                    <button
                      key={rate}
                      onClick={() => changeSpeed(rate)}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: playbackRate === rate ? 'var(--accent-rose)' : '#fff',
                        padding: '4px 8px',
                        textAlign: 'center',
                        fontSize: '0.75rem',
                        fontWeight: playbackRate === rate ? 'bold' : 'normal',
                        cursor: 'pointer',
                        transition: 'background 0.2s'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)'}
                      onMouseLeave={(e) => e.currentTarget.style.background = 'none'}
                    >
                      {rate}x
                    </button>
                  ))}
                </div>
              )}
            </div>
 
            {}
            <button
              onClick={toggleFullscreen}
              style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', opacity: 0.8, display: 'flex', alignItems: 'center' }}
            >
              {isFullscreen ? <Minimize size={18} /> : <Maximize size={18} />}
            </button>
          </div>
          
        </div>
      </div>
    </div>
  );
};
