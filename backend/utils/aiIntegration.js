// Call Google Gemini API with retry logic and proper error handling
const callAI = async (question, context) => {
  const prompt = `You are a helpful assistant. Answer the following question STRICTLY based on the provided documents. If the answer is not in the documents, say "I cannot find this information in the provided documents."

Documents:
${context}

Question: ${question}

Answer:`;

  // Models in order of preference (most stable/available first)
  const modelConfigs = [
  'gemini-3.5-flash-lite',
  'gemini-3.8-flash',
];

  const MAX_RETRIES = 3;
  const INITIAL_DELAY = 2000;
  let lastError = null;

  for (const model of modelConfigs) {
    for (let retryCount = 0; retryCount <= MAX_RETRIES; retryCount++) {
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${process.env.GEMINI_API_KEY}`;
        
        const response = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{
              parts: [{ text: prompt }]
            }]
          })
        });

        const data = await response.json();

        if (response.ok) {
          if (data.candidates && data.candidates[0].content) {
            const answer = data.candidates[0].content.parts[0].text;
            console.log(`✅ Successfully used model: ${model}`);
            return {
              answer: answer,
              tokensUsed: 0,
              model: 'gemini',
            };
          }
        } else {
          const errorData = data.error || {};
          const errorCode = errorData.code;
          
          // Retry on temporary errors (503, 429)
          if ((errorCode === 503 || errorCode === 429) && retryCount < MAX_RETRIES) {
            const delay = INITIAL_DELAY * Math.pow(2, retryCount);
            console.log(`⚠️  ${model}: Error ${errorCode}. Retrying in ${delay / 1000}s... (Attempt ${retryCount + 1}/${MAX_RETRIES})`);
            await new Promise(r => setTimeout(r, delay));
            continue;
          }
          
          // Don't retry on 404 (model not found) - try next model
          if (errorCode === 404) {
            console.log(`⚠️  ${model} not available, trying next model...`);
            break;
          }
          
          lastError = data.error;
        }
      } catch (error) {
        console.error(`❌ Error calling ${model}:`, error.message);
        lastError = error;
        break;
      }
    }
  }

  // If all models failed, throw proper error
  if (lastError) {
    if (typeof lastError === 'object' && lastError.code) {
      const status = lastError.code;
      const errorMessage = lastError.message || 'Unknown error';
      
      if (status === 404) {
        throw new Error(`Gemini API Error: No compatible model found. ${errorMessage}`);
      }
      if (status === 401 || status === 403) {
        throw new Error('Gemini API Error: Invalid or missing API key. Please check GEMINI_API_KEY in .env file.');
      }
      if (status === 429) {
        throw new Error('Gemini API Error: Rate limit exceeded. Please try again later.');
      }
      if (status === 400) {
        if (errorMessage.includes('quota') || errorMessage.includes('Quota')) {
          throw new Error('Gemini API Error: Quota exceeded. Please check your billing at https://console.cloud.google.com/billing');
        }
      }
      if (status === 503) {
        throw new Error('Gemini API Error: Service temporarily unavailable. Please try again later.');
      }
      throw new Error(`Gemini API Error: ${errorMessage}`);
    }
    if (typeof lastError === 'object' && lastError.message) {
      throw new Error(`Gemini API Error: ${lastError.message}`);
    }
  }

  throw new Error('Gemini API Error: Failed to get response from all available models. Please try again later.');
};

module.exports = {
  callAI,
};
