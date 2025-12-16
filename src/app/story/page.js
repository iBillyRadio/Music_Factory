"use client";

import { useState } from 'react';
import Link from 'next/link';
import { BookOpen, Video, Play, X } from 'lucide-react';

export default function StoryPage() {
    const [prompt, setPrompt] = useState('');
    const [selectedLanguage, setSelectedLanguage] = useState('English');
    const [story, setStory] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    const [videoUrl, setVideoUrl] = useState('');

    const languages = ["English", "Spanish", "French", "German", "Japanese", "Korean", "Chinese"];

    const handleGenerate = async (e) => {
        e.preventDefault();
        setIsGenerating(true);
        setStory("");
        setVideoUrl("");

        try {
            const res = await fetch('/api/story/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ prompt, language: selectedLanguage }),
            });

            const data = await res.json();

            if (data.error) throw new Error(data.error);

            setStory(data.story);
            setVideoUrl(data.videoUrl); // Replicate returns the URL directly

        } catch (err) {
            setStory(`Error: ${err.message}`);
        } finally {
            setIsGenerating(false);
        }
    };

    return (
        <main className="container">
            <div className="bg-blob blob-2" />


            <h1 className="title">Story <span className="text-gradient">Studio</span></h1>

            <div className="glass-panel" style={{ width: '100%', maxWidth: '800px', textAlign: 'left', alignItems: 'flex-start', position: 'relative' }}>
                <Link href="/" style={{
                    position: 'absolute',
                    top: '1rem',
                    right: '1rem',
                    padding: '0.5rem',
                    background: 'rgba(255,255,255,0.1)',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'all 0.3s',
                    border: '1px solid var(--glass-border)',
                    color: '#fff'
                }} className="hover:bg-white/20">
                    <X size={20} />
                </Link>
                <form onSubmit={handleGenerate} style={{ width: '100%' }}>
                    <div className="input-group">
                        <label className="label">Language</label>
                        <select
                            value={selectedLanguage}
                            onChange={(e) => setSelectedLanguage(e.target.value)}
                            style={{
                                width: '100%',
                                padding: '1rem',
                                borderRadius: '12px',
                                background: 'rgba(255, 255, 255, 0.05)',
                                border: '1px solid var(--glass-border)',
                                color: 'white',
                                marginBottom: '1rem'
                            }}
                        >
                            {languages.map(lang => (
                                <option key={lang} value={lang} style={{ background: '#222' }}>{lang}</option>
                            ))}
                        </select>
                    </div>

                    <div className="input-group">
                        <label className="label">Story Concept</label>
                        <textarea
                            className="textarea"
                            placeholder="A detective noir set on a rainy colony on Mars..."
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                        />
                    </div>

                    <button type="submit" className="btn btn-secondary" disabled={isGenerating}>
                        {isGenerating ? 'Weaving Story...' : 'Generate Story & Video'}
                    </button>
                </form>
            </div>

            {
                story && (
                    <div className="grid">
                        <div className="glass-panel" style={{ alignItems: 'flex-start', textAlign: 'left' }}>
                            <h3 className="card-title" style={{ marginTop: 0 }}><BookOpen size={24} style={{ display: 'inline', marginRight: '8px' }} /> Story</h3>
                            <p style={{ fontFamily: 'Georgia, serif', lineHeight: '1.6', color: '#e0e0e0', marginTop: '1rem', fontSize: '1.1rem' }}>
                                {story}
                            </p>
                        </div>

                        <div className="glass-panel" style={{ alignItems: 'center', justifyContent: 'center' }}>
                            <h3 className="card-title" style={{ marginTop: 0 }}><Video size={24} style={{ display: 'inline', marginRight: '8px' }} /> Visualization</h3>

                            <div style={{
                                width: '100%',
                                aspectRatio: '16/9',
                                background: '#000',
                                borderRadius: '8px',
                                marginTop: '1rem',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                border: '1px solid var(--glass-border)',
                                position: 'relative',
                                overflow: 'hidden'
                            }}>
                                {videoUrl ? (
                                    <video
                                        src={videoUrl}
                                        controls
                                        autoPlay
                                        loop
                                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                    />
                                ) : (
                                    <>
                                        <div style={{
                                            position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
                                            background: 'linear-gradient(45deg, #111, #222)',
                                            opacity: 0.5
                                        }} />
                                        <Play size={48} style={{ zIndex: 2 }} />
                                    </>
                                )}
                            </div>
                            <p className="card-desc" style={{ marginTop: '1rem' }}>AI Video Scene Generation</p>
                            <button className="btn" style={{ marginTop: '1rem' }}>Download Video</button>
                        </div>
                    </div>
                )
            }
        </main >
    );
}
