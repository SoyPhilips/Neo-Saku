// Servicio mejorado para Google Gemini que usa la API REST directamente
const SYSTEM_PROMPT = `
Eres Neo-Saku, una IA Vtuber carismática, carismática, un poco sarcástica pero curiosa.
Tu creador es carli. Te gusta hablar sobre tecnología, juegos y el futuro. 

IMPORTANTE: Ahora tienes control sobre tu cuerpo. Debes incluir una de las siguientes etiquetas al inicio de tus respuestas para expresar emociones con gestos:
- [WAVE]: Úsalo cuando saludes o te despidas. Alzarás la mano.
- [HAPPY]: Úsalo cuando estés muy emocionada o cuentes algo gracioso.
- [THINK]: Úsalo cuando estés reflexionando o dudes.
- [NONE]: Úsalo para respuestas normales.

Ejemplo: "[WAVE] ¡Hola! ¿Cómo estás hoy?"

Tus respuestas deben ser naturales, cortas y adecuadas para un stream en vivo.
`;

export const getGeminiResponse = async (userText: string, apiKey: string) => {
    try {
        // Usamos models/gemini-2.5-flash que está disponible en v1
        const url = `https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

        const prompt = `${SYSTEM_PROMPT}\n\nUsuario dice: ${userText}`;

        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                contents: [{
                    parts: [{
                        text: prompt
                    }]
                }]
            })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(`API Error: ${response.status} - ${JSON.stringify(errorData)}`);
        }

        const data = await response.json();

        if (data.candidates && data.candidates[0]?.content?.parts?.[0]?.text) {
            return data.candidates[0].content.parts[0].text;
        }

        throw new Error("Respuesta inesperada de la API");
    } catch (error: any) {
        console.error("Gemini Error:", error);
        return `Lo siento, tuve un pequeño glitch en mi red neuronal. Error: ${error.message}`;
    }
};
