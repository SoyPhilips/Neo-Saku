import React, { useState, useEffect, useRef } from 'react';
import { getGeminiResponse } from './utils/geminiService';
import { ttsService } from './utils/ttsService'; // Asumiendo que existe, o usaremos Web Speech directo si falla
import VRMVisualizer from './components/VRMVisualizer';
import type { VRMVisualizerRef } from './components/VRMVisualizer';
import { Send, Settings } from 'lucide-react';

const GEMINI_API_KEY = "AIzaSyCKri45f1rzyUFRW68IN_4D4GQJ6QJsncA";

function App() {
    const [input, setInput] = useState('');
    const [messages, setMessages] = useState<{ role: string, text: string }[]>([]);
    const [isTyping, setIsTyping] = useState(false);
    const chatEndRef = useRef<HTMLDivElement>(null);
    const vrmRef = useRef<VRMVisualizerRef>(null);

    const handleSend = async () => {
        if (!input.trim() || isTyping) return;

        const userText = input;
        const userMessage = { role: 'user', text: userText };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsTyping(true);

        try {
            // 1. Obtener respuesta de Gemini
            const rawResponse = await getGeminiResponse(userText, GEMINI_API_KEY);

            let finalResponse = rawResponse;
            let gesture = 'NONE';

            // 2. Parser básico de gestos [GESTURE]
            const gestureMatch = rawResponse.match(/\[([A-Z]+)\]/);
            if (gestureMatch) {
                gesture = gestureMatch[1];
                finalResponse = rawResponse.replace(/\[[A-Z]+\]/, '').trim();
                vrmRef.current?.triggerGesture(gesture);
            }

            const aiResponse = { role: 'ai', text: finalResponse };
            setMessages(prev => [...prev, aiResponse]);

            // 3. Hablar y mover labios
            vrmRef.current?.triggerTalkingAnimation();

            // Usar ttsService si existe, o fallback simple
            if (ttsService) {
                await ttsService.speak(
                    aiResponse.text,
                    (vol) => vrmRef.current?.setMouthOpen(vol),
                    () => vrmRef.current?.setMouthOpen(0)
                );
            }

        } catch (error: any) {
            console.error("Error global:", error);
            const errorMessage = { role: 'ai', text: `Error: ${error.message || 'Desconocido'}` };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsTyping(false);
        }
    };

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    return (
        <div style={{ position: 'relative', width: '100vw', height: '100vh', background: 'radial-gradient(circle, #1a1a1f 0%, #0c0c0e 100%)', overflow: 'hidden' }}>
            {/* 3D Avatar Area */}
            <VRMVisualizer ref={vrmRef} />

            {/* UI Overlay */}
            <div style={{
                position: 'absolute',
                bottom: '20px',
                left: '50%',
                transform: 'translateX(-50%)',
                width: '90%',
                maxWidth: '800px',
                zIndex: 10,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '10px'
            }}>
                {/* Chat History */}
                <div style={{
                    width: '100%',
                    maxWidth: '600px',
                    height: '300px',
                    overflowY: 'auto',
                    marginBottom: '10px',
                    padding: '10px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px',
                    scrollbarWidth: 'none',
                    maskImage: 'linear-gradient(to bottom, transparent, black 10%, black 90%, transparent)'
                }}>
                    {messages.map((m, i) => (
                        <div key={i} style={{
                            alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
                            background: m.role === 'user' ? 'rgba(74, 144, 226, 0.2)' : 'rgba(255, 255, 255, 0.1)',
                            padding: '10px 18px',
                            borderRadius: '20px',
                            fontSize: '15px',
                            maxWidth: '80%',
                            backdropFilter: 'blur(8px)',
                            border: '1px solid rgba(255,255,255,0.1)',
                            color: 'white',
                            boxShadow: '0 4px 15px rgba(0,0,0,0.1)'
                        }}>
                            {m.text}
                        </div>
                    ))}
                    <div ref={chatEndRef} />
                </div>

                {/* Input Area */}
                <div style={{
                    width: '100%',
                    maxWidth: '600px',
                    display: 'flex',
                    gap: '12px',
                    background: 'rgba(255,255,255,0.06)',
                    padding: '12px 20px',
                    borderRadius: '40px',
                    border: '1px solid rgba(255,255,255,0.12)',
                    backdropFilter: 'blur(15px)',
                    boxShadow: '0 8px 32px rgba(0,0,0,0.3)'
                }}>
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                        placeholder="Escribe algo a Neo-Saku..."
                        disabled={isTyping}
                        style={{
                            flex: 1,
                            background: 'transparent',
                            border: 'none',
                            outline: 'none',
                            color: 'white',
                            fontSize: '16px'
                        }}
                    />
                    <button
                        onClick={handleSend}
                        disabled={isTyping}
                        style={{
                            background: 'transparent',
                            border: 'none',
                            cursor: isTyping ? 'default' : 'pointer',
                            color: isTyping ? '#555' : '#4a90e2',
                            transition: 'transform 0.2s'
                        }}
                        onMouseEnter={(e) => !isTyping && (e.currentTarget.style.transform = 'scale(1.2)')}
                        onMouseLeave={(e) => !isTyping && (e.currentTarget.style.transform = 'scale(1)')}
                    >
                        <Send size={24} />
                    </button>
                </div>
            </div>
        </div>
    );
}

export default App;
