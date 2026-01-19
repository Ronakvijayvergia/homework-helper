import * as FileSystem from 'expo-file-system';

const API_KEY = process.env.EXPO_PUBLIC_VIBECODE_GOOGLE_API_KEY;
const API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3-pro-image-preview:generateContent';

const SOLVE_PROMPT = `Complete this assignment by writing the correct answer in pen, and show all work for all problems.
Write directly on the worksheet/paper in a natural handwriting style.
Make sure all answers are clearly visible and all work is shown step by step.
The handwriting should look like a student completed it neatly in blue or black pen.`;

export interface SolveHomeworkResult {
  success: boolean;
  solvedImageUri?: string;
  error?: string;
}

export async function solveHomework(imageUri: string): Promise<SolveHomeworkResult> {
  try {
    if (!API_KEY) {
      throw new Error('API key not configured');
    }

    // Read the image as base64
    const imageBase64 = await FileSystem.readAsStringAsync(imageUri, {
      encoding: FileSystem.EncodingType.Base64,
    });

    // Determine mime type from URI
    const extension = imageUri.split('.').pop()?.toLowerCase();
    let mimeType = 'image/jpeg';
    if (extension === 'png') {
      mimeType = 'image/png';
    } else if (extension === 'webp') {
      mimeType = 'image/webp';
    }

    // Call the Nano Banana Pro API directly
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'x-goog-api-key': API_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [
            { text: SOLVE_PROMPT },
            { inlineData: { mimeType, data: imageBase64 } },
          ],
        }],
        generationConfig: {
          responseModalities: ['Image'],
          imageConfig: {
            aspectRatio: '3:4',
          },
        },
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('API Error:', errorText);
      throw new Error(`API request failed: ${response.status}`);
    }

    const data = await response.json();

    // Find the image part in the response
    const imagePart = data.candidates?.[0]?.content?.parts?.find(
      (p: { inlineData?: { data: string; mimeType: string } }) => p.inlineData
    );

    if (!imagePart?.inlineData?.data) {
      console.error('API Response:', JSON.stringify(data, null, 2));
      throw new Error('No image generated in response');
    }

    // Save the generated image
    const timestamp = Date.now();
    const solvedImageUri = `${FileSystem.documentDirectory}solved_homework_${timestamp}.png`;

    await FileSystem.writeAsStringAsync(solvedImageUri, imagePart.inlineData.data, {
      encoding: FileSystem.EncodingType.Base64,
    });

    return {
      success: true,
      solvedImageUri,
    };
  } catch (error) {
    console.error('Solve homework error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred',
    };
  }
}
