import React, { useState, useRef, useEffect } from 'react';
import { FaVideo, FaVideoSlash, FaMicrophone, FaMicrophoneSlash, FaPhoneSlash, FaDesktop, FaExpand, FaCompress } from 'react-icons/fa';
import './VideoCall.css';

export default function VideoCall({ consultation, callerName, onEnd, isIncoming = false }) {
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [callStatus, setCallStatus] = useState(isIncoming ? 'ringing' : 'connecting');
  const [callDuration, setCallDuration] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const containerRef = useRef(null);
  const streamRef = useRef(null);

  useEffect(() => {
    if (callStatus === 'connected') {
      const timer = setInterval(() => setCallDuration(d => d + 1), 1000);
      return () => clearInterval(timer);
    }
  }, [callStatus]);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      streamRef.current = stream;
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }
      return stream;
    } catch (err) {
      console.error('Camera access error:', err);
      alert('Unable to access camera/microphone. Please check permissions.');
    }
  };

  const handleAccept = async () => {
    await startCamera();
    setCallStatus('connected');
  };

  const handleStartCall = async () => {
    await startCamera();
    setCallStatus('connected');
  };

  const handleEnd = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
    setCallStatus('ended');
    setTimeout(() => onEnd?.(), 1500);
  };

  const toggleMute = () => {
    if (streamRef.current) {
      streamRef.current.getAudioTracks().forEach(track => track.enabled = !track.enabled);
    }
    setIsMuted(!isMuted);
  };

  const toggleVideo = () => {
    if (streamRef.current) {
      streamRef.current.getVideoTracks().forEach(track => track.enabled = !track.enabled);
    }
    setIsVideoOn(!isVideoOn);
  };

  const toggleScreenShare = async () => {
    if (!isScreenSharing) {
      try {
        const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = screenStream;
        }
        setIsScreenSharing(true);
        screenStream.getVideoTracks()[0].onended = () => {
          setIsScreenSharing(false);
          startCamera();
        };
      } catch {}
    } else {
      startCamera();
      setIsScreenSharing(false);
    }
  };

  const toggleFullscreen = () => {
    if (!isFullscreen && containerRef.current) {
      containerRef.current.requestFullscreen?.();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.();
      setIsFullscreen(false);
    }
  };

  const formatDuration = (seconds) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  return (
    <div className="video-call-container" ref={containerRef}>
      <div className="video-grid">
        <div className="remote-video-wrapper">
          {callStatus === 'connected' ? (
            <video ref={remoteVideoRef} autoPlay playsInline className="remote-video" />
          ) : (
            <div className="video-placeholder">
              <div className="placeholder-avatar">
                {callerName?.[0] || '?'}
              </div>
              <h3>{callerName || 'Connecting...'}</h3>
              {callStatus === 'ringing' && <p className="ringing-text">Incoming call...</p>}
              {callStatus === 'connecting' && <p className="connecting-text">Calling...</p>}
              {callStatus === 'ended' && <p className="ended-text">Call Ended</p>}
            </div>
          )}
          {callStatus === 'connected' && (
            <div className="call-timer">{formatDuration(callDuration)}</div>
          )}
        </div>

        <div className="local-video-wrapper">
          <video ref={localVideoRef} autoPlay playsInline muted className="local-video" />
          {!isVideoOn && (
            <div className="video-off-overlay">
              <FaVideoSlash />
            </div>
          )}
          <span className="local-label">You</span>
        </div>
      </div>

      <div className="call-controls">
        {callStatus === 'ringing' && (
          <>
            <button className="control-btn accept-btn" onClick={handleAccept}>
              <FaVideo /> Accept
            </button>
            <button className="control-btn end-btn" onClick={handleEnd}>
              <FaPhoneSlash /> Decline
            </button>
          </>
        )}

        {callStatus === 'connecting' && (
          <button className="control-btn end-btn" onClick={handleEnd}>
            <FaPhoneSlash /> Cancel
          </button>
        )}

        {callStatus === 'connected' && (
          <>
            <button className={`control-btn ${isMuted ? 'active' : ''}`} onClick={toggleMute}>
              {isMuted ? <FaMicrophoneSlash /> : <FaMicrophone />}
            </button>
            <button className={`control-btn ${!isVideoOn ? 'active' : ''}`} onClick={toggleVideo}>
              {isVideoOn ? <FaVideo /> : <FaVideoSlash />}
            </button>
            <button className={`control-btn ${isScreenSharing ? 'active' : ''}`} onClick={toggleScreenShare}>
              <FaDesktop />
            </button>
            <button className="control-btn end-btn" onClick={handleEnd}>
              <FaPhoneSlash />
            </button>
            <button className="control-btn" onClick={toggleFullscreen}>
              {isFullscreen ? <FaCompress /> : <FaExpand />}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
