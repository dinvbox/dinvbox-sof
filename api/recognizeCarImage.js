export default async function handler(req, res) {
    const { imageBase64 } = req.body;
  
    // ... (preparar la solicitud a Google Vision)
  
    try {
      const response = await fetch(
        `https://vision.googleapis.com/v1/images:annotate?key=${process.env.GOOGLE_VISION_API_KEY}`, // Utiliza la variable de entorno sin REACT_APP_
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(requestBody),
        }
      );
  
      // ... (procesar la respuesta)
  
      res.status(200).json({ carModel });
    } catch (error) {
      console.error('Error al reconocer el coche con Google Vision:', error);
      res.status(500).json({ error: 'Error al procesar la imagen' });
    }
  }