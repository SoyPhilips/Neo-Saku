// ttsService.ts - Restaurado a Web Speech API basico y robusto
export interface TTSService {
    speak: (text: string, onAudioData?: (volume: number) => void, onEnd?: () => void) => Promise<void>;
    stop: () => void;
}

class WebSpeechTTS implements TTSService {
    private synth: SpeechSynthesis;

    constructor() {
        this.synth = window.speechSynthesis;
    }

    async speak(text: string, onAudioData?: (volume: number) => void, onEnd?: () => void): Promise<void> {
        return new Promise((resolve) => {
            this.synth.cancel();
            const utterance = new SpeechSynthesisUtterance(text);
            const voices = this.synth.getVoices();

            // Intentar encontrar una voz femenina en español
            const selectedVoice = voices.find(v => v.lang.startsWith('es') && (v.name.includes('Helena') || v.name.includes('Sabina') || v.name.includes('Zira') || v.name.includes('Google'))) ||
                voices.find(v => v.name.toLowerCase().includes('female')) ||
                voices[0];

            if (selectedVoice) {
                utterance.voice = selectedVoice;
            }

            utterance.pitch = 1.0;
            utterance.rate = 1.0;
            utterance.volume = 1.0;

            utterance.onend = () => {
                onEnd?.();
                resolve();
            };

            utterance.onerror = (e) => {
                console.error("TTS Error:", e);
                onEnd?.();
                resolve();
            };

            // Simular analisis de audio para movimiento de labios
            if (onAudioData) {
                let interval = window.setInterval(() => {
                    const fakeVolume = 0.1 + Math.random() * 0.5; // Simular volumen
                    onAudioData(fakeVolume);
                }, 50);

                const originalOnEnd = utterance.onend;
                utterance.onend = (e) => {
                    clearInterval(interval);
                    onAudioData(0);
                    if (originalOnEnd) originalOnEnd.call(utterance, e);
                };
            }

            this.synth.speak(utterance);
        });
    }

    stop(): void {
        this.synth.cancel();
    }
}

export const ttsService = new WebSpeechTTS();
