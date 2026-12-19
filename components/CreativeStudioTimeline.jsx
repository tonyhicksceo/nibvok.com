import React, { useState, useEffect, useRef } from 'react';
import { DataSet } from 'vis-data';
import { Timeline } from 'vis-timeline/peer/esm/vis-timeline';
import 'vis-timeline/styles/vis-timeline-graph2d.css';

const CreativeStudioTimeline = () => {
  const containerRef = useRef(null);
  const timelineInstance = useRef(null);
  const playheadRef = useRef(null);

  // State
  const totalDuration = 180; // 3 minutes in seconds
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  // Setup Timeline
  useEffect(() => {
    if (!containerRef.current) return;

    // Use midnight today as a base date to avoid epoch issues
    const base = new Date(); base.setHours(0, 0, 0, 0);
    const ms = (sec) => base.getTime() + (sec * 1000);

    // Groups (The "Tracks" on the left)
    const groups = new DataSet([
      { id: 'video1', content: 'Video 1' },
      { id: 'video2', content: 'Video 2' },
      { id: 'audio', content: 'Audio' },
      { id: 'text', content: 'Text' },
    ]);

    // Items (The colored clips)
    const items = new DataSet([
      { id: 1, group: 'video1', content: 'Intro', start: ms(5), end: ms(45), className: 'clip-video' },
      { id: 2, group: 'video2', content: 'Main Content', start: ms(45), end: ms(105), className: 'clip-video' },
      { id: 3, group: 'audio', content: 'Background Music', start: ms(0), end: ms(90), className: 'clip-audio' },
      { id: 4, group: 'audio', content: 'Voiceover', start: ms(60), end: ms(100), className: 'clip-voice' },
      { id: 5, group: 'text', content: 'Captions', start: ms(10), end: ms(40), className: 'clip-text' },
    ]);

    // Options
    const options = {
      stack: true,
      editable: { add: true, updateTime: true, updateGroup: true, remove: true },
      start: ms(0),
      end: ms(totalDuration),
      showCurrentTime: false, // We will use our custom playhead
      orientation: 'top',
      zoomable: true,
      moveable: true,
      selectable: true,
      snap: null, // Allow smooth, free dragging
    };

    // Initialize Timeline
    timelineInstance.current = new Timeline(containerRef.current, items, groups, options);

    // Hook into timeline clicking to "scrub" (move the playhead)
    timelineInstance.current.on('click', (props) => {
      if (props.item) return; // Don't scrub if clicking on a clip
      const clickedTime = (props.time - base.getTime()) / 1000;
      setCurrentTime(Math.max(0, Math.min(clickedTime, totalDuration)));
    });

    // Cleanup
    return () => {
      if (timelineInstance.current) {
        timelineInstance.current.destroy();
      }
    };
  }, [totalDuration]);

  // Playback logic
  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      setCurrentTime((prev) => {
        const next = prev + 0.1;
        if (next >= totalDuration) {
          setIsPlaying(false);
          return 0;
        }
        return next;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [isPlaying, totalDuration]);

  // Update Playhead Position
  useEffect(() => {
    if (playheadRef.current) {
      const percent = (currentTime / totalDuration) * 100;
      // 80px is the standard width of the vis-timeline labels
      playheadRef.current.style.left = `calc(${percent}% * 0.9 + 80px)`;

      // Optional: Move the timeline view automatically if user scrubs
      timelineInstance.current?.setCurrentTime(new Date(Date.now() - (new Date().getHours()*3600 + new Date().getMinutes()*60 + new Date().getSeconds()) * 1000 + currentTime * 1000));
    }
  }, [currentTime, totalDuration]);

  const togglePlay = () => setIsPlaying(!isPlaying);

  // Format time (e.g., 01:23 / 03:00)
  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = Math.floor(seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  return (
    <div style={{ width: '100%', position: 'relative', padding: '20px', background: '#1e1e1e', color: 'white', borderRadius: '8px' }}>

      {/* Header Controls */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
        <h3 style={{ margin: 0 }}>Timeline</h3>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span>{formatTime(currentTime)} / {formatTime(totalDuration)}</span>
          <button onClick={togglePlay} style={{ background: '#7C5CFC', border: 'none', color: 'white', padding: '8px 16px', borderRadius: '4px', cursor: 'pointer' }}>
            {isPlaying ? 'Pause' : 'Play'}
          </button>
        </div>
      </div>

      {/* Timeline Container */}
      <div style={{ position: 'relative', marginTop: '20px', paddingLeft: '80px' }}>
        <div ref={containerRef} style={{ height: '400px', width: '100%' }} />

        {/* Custom Playhead */}
        <div
          ref={playheadRef}
          className="playhead"
          style={{ left: '80px' }} // Initial position at 0 seconds
        />
      </div>

    </div>
  );
};

export default CreativeStudioTimeline;
