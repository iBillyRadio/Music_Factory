import Link from 'next/link';
import { Music, BookOpen } from 'lucide-react';

export default function Home() {
    return (
        <main className="container">
            {/* Background decoration */}
            <div className="bg-blob blob-1" />
            <div className="bg-blob blob-2" />

            <h1 className="title">
                Music <span className="text-gradient">Factory</span>
            </h1>
            <p className="subtitle">
                Unleash your creativity with AI-powered music, lyrics, stories, and videos.
            </p>

            <div className="grid">
                {/* Music Card */}
                <Link href="/music">
                    <div className="glass-panel">
                        <div className="icon-box">
                            <Music size={48} />
                        </div>
                        <h2 className="card-title">Music Studio</h2>
                        <p className="card-desc">Generative Audio & Lyrics</p>
                    </div>
                </Link>

                {/* Story Card */}
                <Link href="/story">
                    <div className="glass-panel story">
                        <div className="icon-box">
                            <BookOpen size={48} />
                        </div>
                        <h2 className="card-title">Story Studio</h2>
                        <p className="card-desc">Interactive Stories & Videos</p>
                    </div>
                </Link>
            </div>
        </main>
    );
}
