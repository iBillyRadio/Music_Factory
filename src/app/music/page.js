"use client";

import { useState } from 'react';
import Link from 'next/link';
import { Music, Mic2, Play, Volume2, X } from 'lucide-react';

export default function MusicPage() {
    const [prompt, setPrompt] = useState('');
    const [selectedGenres, setSelectedGenres] = useState([]);
    const [selectedLanguage, setSelectedLanguage] = useState('English');
    const [selectedVoice, setSelectedVoice] = useState('Female');
    const [selectedSpeed, setSelectedSpeed] = useState('Medium');
    const [lyrics, setLyrics] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);

    const genres = [
        "Cyberpunk", "Lo-fi", "Trap", "Rock", "Synthwave", "Jazz", "Ambient", "Metal",
        "Hip Hop", "R&B", "Soul", "EDM", "House", "Techno", "Dubstep",
        "Country", "Folk", "Acoustic", "Classical", "Orchestral",
        "Reggae", "Latin", "Afrobeat", "K-Pop", "J-Pop",
        "Punk", "Grunge", "Blues", "Funk", "Gospel"
    ];

    const toggleGenre = (genre) => {
        if (selectedGenres.includes(genre)) {
            setSelectedGenres(selectedGenres.filter(g => g !== genre));
        } else {
            if (selectedGenres.length >= 2) {
                // Replace the second one if 2 are already selected, keep primary
                setSelectedGenres([selectedGenres[0], genre]);
            } else {
                setSelectedGenres([...selectedGenres, genre]);
            }
        }
    };

    const languages = ["English", "Spanish", "French", "German", "Japanese", "Korean", "Chinese"];
    const voices = ["Female", "Male", "Duet", "Instrumental"];
    const speeds = ["Slow", "Medium", "Fast"];

    const [styleTags, setStyleTags] = useState('');
    const [songTitle, setSongTitle] = useState('');
    const [sunoLink, setSunoLink] = useState('');
    const [audioUrl, setAudioUrl] = useState('');

    const handlePlaySuno = () => {
        if (!sunoLink) return;

        // Extract ID from URL
        // Patterns: 
        // https://suno.com/song/ID
        // https://app.suno.ai/song/ID
        // Just ID

        let id = sunoLink;
        const urlMatch = sunoLink.match(/song\/([a-f0-9\-]+)/);
        if (urlMatch) {
            id = urlMatch[1];
        }

        // Construct CDN URL (unofficial but standard)
        // Usually: https://cdn1.suno.ai/ID.mp3
        const mp3 = `https://cdn1.suno.ai/${id}.mp3`;
        setAudioUrl(mp3);
    };

    const handleGenerate = async (e) => {
        e.preventDefault();
        setIsGenerating(true);
        setLyrics("");
        setStyleTags("");
        setSongTitle("");

        try {
            const res = await fetch('/api/music/generate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    prompt: prompt,
                    genre: selectedGenres.join(', '),
                    language: selectedLanguage,
                    voice: selectedVoice,
                    speed: selectedSpeed,
                    title: "My New Song"
                }),
            });

            const data = await res.json();

            // ... (rest of handler remains the same but re-included for context if needed, but I will just close the function start here and rely on original code for the bottom half if I can match correctly, but replacing logic is safer to encompass the changes to 'genre' payload)

            if (data.error) {
                setLyrics(`Error: ${data.details || data.error}`);
            } else {
                if (data.manualMode) {
                    // Fallback to Manual Mode if Suno failed but Lyrics worked
                    setLyrics(data.lyrics);
                    setStyleTags(data.style);
                    setSongTitle(data.title);
                } else {
                    // Auto Mode Success
                    console.log("Suno Data:", data);
                    setLyrics(data.lyrics);
                    setStyleTags(data.style);
                    setSongTitle(data.title);

                    // Alert user or show status. For now, append to lyrics or status.
                    // A cleaner way is to just let them see the lyrics/style, and maybe show a toast.
                    // But showing the ID is helpful.
                    const ids = data.clips?.map(c => c.id).join(', ');
                    // If we have IDs, maybe pre-fill the input?
                    if (ids) {
                        // Just take the first one
                        setSunoLink(`https://suno.com/song/${data.clips[0].id}`);
                        // setAudioUrl... we could try to set it immediately but it takes time to render.
                    }
                }
            }
        } catch (err) {
            setLyrics(`Failed to connect to server: ${err.message}`);
        } finally {
            setIsGenerating(false);
        }
    };

    const [copiedLyrics, setCopiedLyrics] = useState(false);

    const handleCopyLyrics = async () => {
        try {
            await navigator.clipboard.writeText(lyrics);
            setCopiedLyrics(true);
            setTimeout(() => setCopiedLyrics(false), 2000);
        } catch (err) {
            console.error('Failed to copy using Clipboard API', err);
            // Fallback for older browsers or non-secure contexts
            const textArea = document.createElement("textarea");
            textArea.value = lyrics;
            document.body.appendChild(textArea);
            textArea.focus();
            textArea.select();
            try {
                document.execCommand('copy');
                setCopiedLyrics(true);
                setTimeout(() => setCopiedLyrics(false), 2000);
            } catch (err) {
                console.error('Fallback copy failed', err);
                alert("Could not copy lyrics automatically. Please select all and copy manually.");
            }
            document.body.removeChild(textArea);
        }
    };

    const [copiedTags, setCopiedTags] = useState(false);

    const handleCopyTags = async () => {
        try {
            await navigator.clipboard.writeText(styleTags);
            setCopiedTags(true);
            setTimeout(() => setCopiedTags(false), 2000);
        } catch (err) {
            console.error('Failed to copy tags', err);
            const textArea = document.createElement("textarea");
            textArea.value = styleTags;
            document.body.appendChild(textArea);
            textArea.focus();
            textArea.select();
            try {
                document.execCommand('copy');
                setCopiedTags(true);
                setTimeout(() => setCopiedTags(false), 2000);
            } catch (err) {
                alert("Manual copy required.");
            }
            document.body.removeChild(textArea);
        }
    };

    return (
        <main className="container">
            <div className="bg-blob blob-1" />



            <h1 className="title">Music <span className="text-gradient">Studio</span></h1>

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
                        <label className="label">Select Vibe (Select 2)</label>
                        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                            {genres.map(g => {
                                const isSelected = selectedGenres.includes(g);
                                const isPrimary = selectedGenres[0] === g;
                                let bg = 'rgba(255,255,255,0.1)';
                                if (isSelected) {
                                    bg = isPrimary ? 'var(--primary)' : '#9D4EDD'; // Secondary color: Purple
                                }

                                return (
                                    <button
                                        key={g}
                                        type="button"
                                        onClick={() => toggleGenre(g)}
                                        style={{
                                            padding: '0.5rem 1rem',
                                            borderRadius: '20px',
                                            background: bg,
                                            border: isSelected ? '1px solid white' : '1px solid var(--glass-border)',
                                            color: '#fff',
                                            cursor: 'pointer',
                                            transition: 'all 0.2s',
                                            fontSize: '0.9rem',
                                            boxShadow: isSelected ? '0 0 10px rgba(0,0,0,0.3)' : 'none'
                                        }}
                                    >
                                        {g}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                        <div className="input-group" style={{ flex: 1, minWidth: '150px' }}>
                            <label className="label">Voice</label>
                            <select
                                value={selectedVoice}
                                onChange={(e) => setSelectedVoice(e.target.value)}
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
                                {voices.map(v => (
                                    <option key={v} value={v} style={{ background: '#222' }}>{v}</option>
                                ))}
                            </select>
                        </div>

                        <div className="input-group" style={{ flex: 1, minWidth: '150px' }}>
                            <label className="label">Speed</label>
                            <select
                                value={selectedSpeed}
                                onChange={(e) => setSelectedSpeed(e.target.value)}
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
                                {speeds.map(s => (
                                    <option key={s} value={s} style={{ background: '#222' }}>{s}</option>
                                ))}
                            </select>
                        </div>
                    </div>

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
                        <label className="label">Describe your song</label>
                        <textarea
                            className="textarea"
                            placeholder="A track about a robot discovering emotions..."
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                        />
                    </div>

                    <button type="submit" className="btn" disabled={isGenerating}>
                        {isGenerating ? 'Generating Lyrics & Audio...' : 'Generate New Song'}
                    </button>
                </form>
            </div>

            {lyrics && (
                <div className="grid">
                    <div className="glass-panel" style={{ alignItems: 'flex-start', textAlign: 'left' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
                            <h3 className="card-title" style={{ marginTop: 0 }}><Mic2 size={24} style={{ display: 'inline', marginRight: '8px' }} /> Lyrics</h3>
                            <button
                                className="btn-small"
                                onClick={handleCopyLyrics}
                                style={{ background: copiedLyrics ? 'var(--success)' : undefined }}
                            >
                                {copiedLyrics ? 'Copied!' : 'Copy Lyrics'}
                            </button>
                        </div>
                        <textarea
                            className="textarea"
                            style={{
                                height: '300px',
                                marginTop: '1rem',
                                fontFamily: 'monospace',
                                fontSize: '0.9rem',
                                lineHeight: '1.5'
                            }}
                            value={lyrics}
                            onChange={(e) => setLyrics(e.target.value)}
                        />
                    </div>

                    <div className="glass-panel" style={{ alignItems: 'flex-start', textAlign: 'left' }}>
                        <h3 className="card-title" style={{ marginTop: 0 }}><Music size={24} style={{ display: 'inline', marginRight: '8px' }} /> Style Tags</h3>
                        <p style={{ color: '#ccc', marginBottom: '1rem' }}>Use these tags in Suno "Style of Music" field:</p>

                        <div style={{ background: 'rgba(255,255,255,0.1)', padding: '1rem', borderRadius: '8px', border: '1px solid var(--glass-border)', marginBottom: '1rem' }}>
                            {styleTags}
                        </div>
                        <button
                            className="btn"
                            onClick={handleCopyTags}
                            style={{ background: copiedTags ? 'var(--success)' : undefined }}
                        >
                            {copiedTags ? 'Copied Tags!' : 'Copy Style Tags'}
                        </button>

                        <div style={{ marginTop: '2rem' }}>
                            <h4 style={{ marginBottom: '0.5rem', color: 'white' }}>Song Title</h4>
                            <div style={{ background: 'rgba(255,255,255,0.1)', padding: '0.5rem', borderRadius: '8px', border: '1px solid var(--glass-border)', marginBottom: '1rem' }}>
                                {songTitle}
                            </div>
                            <button className="btn-small" onClick={() => navigator.clipboard.writeText(songTitle)}>Copy Title</button>
                        </div>

                        <div style={{ marginTop: '2rem', borderTop: '1px solid var(--glass-border)', paddingTop: '1rem' }}>
                            <a href="https://suno.com/create" target="_blank" className="btn btn-secondary" style={{ display: 'block', textAlign: 'center' }}>
                                Open Suno to Create ↗
                            </a>
                        </div>
                    </div>
                </div>
            )}

            <div className="glass-panel" style={{ marginTop: '2rem', width: '100%', maxWidth: '800px' }}>
                <h2 className="title" style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Stream Your <span className="text-gradient">Creation</span></h2>
                <div className="input-group">
                    <label className="label">Paste Suno Link or Song ID</label>
                    <div style={{ display: 'flex', gap: '1rem' }}>
                        <input
                            type="text"
                            className="textarea"
                            style={{ minHeight: '50px', height: '50px', paddingTop: '12px' }}
                            placeholder="https://suno.com/song/xxxxxxxx-xxxx-xxxx..."
                            value={sunoLink}
                            onChange={(e) => setSunoLink(e.target.value)}
                        />
                        <button className="btn" style={{ width: 'auto', whiteSpace: 'nowrap' }} onClick={handlePlaySuno}>
                            Play Song
                        </button>
                    </div>
                </div>

                {audioUrl && (
                    <div style={{ marginTop: '2rem', animation: 'fadeIn 0.5s ease' }}>
                        <div style={{
                            width: '100%',
                            background: 'rgba(0,0,0,0.3)',
                            borderRadius: '12px',
                            padding: '1.5rem',
                            border: '1px solid var(--glass-border)',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center'
                        }}>
                            <h3 style={{ marginBottom: '1rem', color: 'var(--primary)' }}>Now Playing</h3>
                            <audio controls autoPlay src={audioUrl} style={{ width: '100%', height: '40px' }} />

                            <a
                                href={audioUrl}
                                download={`suno_song_${Date.now()}.mp3`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn btn-secondary"
                                style={{ marginTop: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', width: 'auto' }}
                            >
                                <Volume2 size={18} /> Download MP3
                            </a>
                        </div>
                    </div>
                )}
            </div>
        </main>
    );
}
