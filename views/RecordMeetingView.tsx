import React, { useState, useRef, useEffect } from 'react';
import { Mic, Square, Upload, Play, FileText, Sparkles, AlertCircle } from 'lucide-react';
import { Button } from '../components/Button';
import { SAMPLE_TRANSCRIPT } from '../constants';
import { analyzeMeetingTranscript } from '../services/geminiService';
import { Meeting, MeetingStatus, ActionItem } from '../types';
import { useNavigate } from 'react-router-dom';

interface RecordMeetingViewProps {
  onMeetingCreated: (meeting: Meeting) => void;
}

export const RecordMeetingView: React.FC<RecordMeetingViewProps> = ({ onMeetingCreated }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [duration, setDuration] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [transcriptText, setTranscriptText] = useState('');
  const navigate = useNavigate();
  const timerRef = useRef<any>(null);

  // Simulate recording timer
  useEffect(() => {
    if (isRecording) {
      timerRef.current = setInterval(() => setDuration(d => d + 1), 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [isRecording]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleToggleRecord = () => {
    if (isRecording) {
      // Stop
      setIsRecording(false);
      // Simulate generating transcript from recorded audio
      setTranscriptText(SAMPLE_TRANSCRIPT.trim());
    } else {
      // Start
      setDuration(0);
      setTranscriptText('');
      setIsRecording(true);
    }
  };

  const handleProcess = async () => {
    if (!transcriptText) return;
    setIsProcessing(true);

    try {
      const analysis = await analyzeMeetingTranscript(transcriptText);
      
      const newMeeting: Meeting = {
        id: `m-${Date.now()}`,
        title: `Meeting - ${new Date().toLocaleDateString()}`,
        date: new Date().toISOString(),
        durationMinutes: Math.ceil(duration / 60) || 30,
        participants: ['You', 'Team'], // Mocked
        status: MeetingStatus.COMPLETED,
        summary: analysis.summary || "Processing failed.",
        actionItems: analysis.actionItems as ActionItem[] || [],
        keyDecisions: analysis.keyDecisions,
        sentimentScore: analysis.sentimentScore,
        transcript: transcriptText.split('\n').map((line, i) => {
          const [speaker, ...text] = line.split(':');
          return {
            speaker: speaker || 'Unknown',
            text: text.join(':').trim(),
            timestamp: i * 15
          };
        })
      };

      onMeetingCreated(newMeeting);
      setTimeout(() => navigate('/meetings'), 500);
      
    } catch (err) {
      console.error(err);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto animate-fadeIn pt-10">
      <div className="text-center mb-10">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Capture Meeting</h1>
        <p className="text-stone-500">Record live audio or upload an existing file to generate insights with Gemini.</p>
      </div>

      <div className="bg-white rounded-2xl border border-stone-200 shadow-xl overflow-hidden relative">
        {/* Recording Status Indicator */}
        {isRecording && (
            <div className="absolute top-0 left-0 w-full h-1 bg-red-500 animate-pulse"></div>
        )}

        <div className="p-12 text-center">
          <div className="mb-8 relative inline-block">
            <div className={`w-32 h-32 rounded-full flex items-center justify-center transition-all duration-300 ${isRecording ? 'bg-red-50 ring-8 ring-red-100' : 'bg-brand-teal/5 ring-8 ring-brand-teal/10'}`}>
              {isRecording ? (
                <Mic size={48} className="text-red-500 animate-pulse" />
              ) : (
                <Mic size={48} className="text-brand-teal" />
              )}
            </div>
          </div>
          
          <div className="text-5xl font-mono font-medium text-gray-900 mb-8 tabular-nums tracking-tight">
            {formatTime(duration)}
          </div>

          <div className="flex justify-center gap-4 mb-8">
            <Button 
              onClick={handleToggleRecord}
              variant={isRecording ? 'secondary' : 'primary'}
              className={`w-40 h-12 rounded-full font-bold text-lg shadow-lg ${isRecording ? 'bg-red-100 text-red-600 hover:bg-red-200 hover:text-red-700' : ''}`}
            >
              {isRecording ? (
                <span className="flex items-center gap-2"><Square fill="currentColor" size={16}/> Stop</span>
              ) : (
                <span className="flex items-center gap-2"><Play fill="currentColor" size={16}/> Record</span>
              )}
            </Button>
          </div>

          <div className="border-t border-stone-100 pt-6 mt-6">
             <p className="text-sm text-stone-400 mb-4 uppercase tracking-wider font-semibold">Or upload file</p>
             <label className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-stone-200 bg-stone-50 text-stone-600 cursor-pointer hover:bg-stone-100 transition-colors">
                <Upload size={18} />
                <span>Select Audio File (MP3, WAV)</span>
                <input type="file" className="hidden" accept="audio/*" onChange={() => {
                    // Simulate file upload
                    setDuration(45 * 60);
                    setTranscriptText(SAMPLE_TRANSCRIPT);
                }} />
             </label>
          </div>
        </div>
      </div>

      {/* Review Section */}
      {(transcriptText || !isRecording && duration > 0) && (
        <div className="mt-8 bg-white rounded-xl border border-stone-200 p-6 animate-slideUp">
            <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold flex items-center gap-2"><FileText size={18} className="text-brand-teal"/> Transcript Preview</h3>
                <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full">Draft</span>
            </div>
            <div className="bg-stone-50 p-4 rounded-lg text-sm text-stone-700 font-mono h-40 overflow-y-auto mb-4 border border-stone-200">
                {transcriptText || "Processing audio..."}
            </div>
            <div className="flex justify-end">
                <Button 
                    disabled={!transcriptText} 
                    onClick={handleProcess} 
                    isLoading={isProcessing}
                    className="bg-gradient-to-r from-brand-teal to-cyan-600 text-white shadow-md hover:shadow-lg"
                >
                    <Sparkles size={18} className="mr-2" />
                    Analyze with Gemini AI
                </Button>
            </div>
        </div>
      )}
    </div>
  );
};