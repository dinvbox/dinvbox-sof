import { Configuration, OpenAIApi } from 'openai';

export default async function handler(req, res) {
  const { userMessage, useSpanish, carInfo, messages } = req.body;

  const configuration = new Configuration({
    apiKey: process.env.OPENAI_API_KEY, // Utiliza la variable de entorno sin REACT_APP_
  });

  const openai = new OpenAIApi(configuration);

  // ... (lógica de tu función getAIResponse)

  try {
    // ... (llamada a la API de OpenAI)
    res.status(200).json({ response: aiResponse });
  } catch (error) {
    console.error('Error al obtener respuesta de OpenAI:', error);
    res.status(500).json({ error: 'Error al obtener respuesta de OpenAI' });
  }
}