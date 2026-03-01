import React, { useState, useRef } from 'react';

const API_STREAM = '/api/crack_safe/stream/';

const App: React.FC = () => {
    const [actualCombination, setActualCombination] = useState('');
    const [attempts, setAttempts] = useState(0);
    const [timeTaken, setTimeTaken] = useState(0);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [isCracked, setIsCracked] = useState(false);
    const abortRef = useRef<AbortController | null>(null);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError(null);
        setIsCracked(false);
        setAttempts(0);
        setTimeTaken(0);
        const combo = actualCombination.replace(/\D/g, '');
        if (combo.length !== 10) {
            setError('Please enter a 10-digit combination');
            return;
        }
        setIsLoading(true);
        abortRef.current = new AbortController();

        try {
            const response = await fetch(API_STREAM, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ actual_combination: combo }),
                signal: abortRef.current.signal,
            });

            if (!response.ok) {
                const text = await response.text();
                const data = text ? (() => { try { return JSON.parse(text); } catch { return null; } })() : null;
                throw new Error(data?.error || response.statusText || 'Request failed');
            }

            const reader = response.body?.getReader();
            const decoder = new TextDecoder();
            if (!reader) throw new Error('No response body');

            let buffer = '';
            while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                buffer += decoder.decode(value, { stream: true });
                const lines = buffer.split('\n');
                buffer = lines.pop() ?? '';
                for (const line of lines) {
                    if (line.startsWith('data: ')) {
                        try {
                            const data = JSON.parse(line.slice(6));
                            if (data.error) throw new Error(data.error);
                            setAttempts(data.attempts);
                            if (data.done) {
                                setTimeTaken(data.time_taken ?? 0);
                                setIsCracked(true);
                            }
                        } catch (err) {
                            if (err instanceof Error && err.message !== 'Request failed') throw err;
                        }
                    }
                }
            }
        } catch (err) {
            if (err instanceof Error) {
                if (err.name === 'AbortError') return;
                setError(err.message);
            } else setError('Request failed');
        } finally {
            setIsLoading(false);
            abortRef.current = null;
        }
    };

    return (
        <div className="app">
            <h1 className="title">Safe Cracker</h1>
            <form onSubmit={handleSubmit} className="form">
                <label className="label">10-digit safe combination</label>
                <div className="input-row">
                    <input
                        type="text"
                        inputMode="numeric"
                        maxLength={10}
                        value={actualCombination}
                        onChange={(e) => setActualCombination(e.target.value.replace(/\D/g, '').slice(0, 10))}
                        placeholder="e.g. 0800666666"
                        className="input"
                        disabled={isLoading}
                    />
                    <button type="submit" disabled={isLoading} className="btn">
                        {isLoading ? 'Cracking…' : 'Crack safe'}
                    </button>
                </div>
            </form>
            {error && <div className="error">{error}</div>}
            <div className="results">
                {isLoading && (
                    <p className="live-hint">Live attempt count (updates until cracked):</p>
                )}
                {isCracked && <p className="cracked-hint">Safe cracked. Counter frozen.</p>}
                <div className="stat attempt-count">
                    <span className="stat-label">Attempts</span>
                    <span className={`stat-value ${isLoading && !isCracked ? 'pulse' : ''}`}>
                        {attempts}
                    </span>
                </div>
                {(isCracked || timeTaken > 0) && (
                    <div className="stat">
                        <span className="stat-label">Time taken</span>
                        <span className="stat-value">{timeTaken.toFixed(6)} s</span>
                    </div>
                )}
            </div>
        </div>
    );
};

export default App;
