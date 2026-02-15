
import { decode, decodeAudioDataPCM } from './audioUtils';

/**
 * Utility to encode a sequence of images and an audio track into a real video file.
 * Fix: Improved compatibility and error resilience.
 */
export const createVideoFromAssets = async (
  images: string[], 
  audioBase64: string,
  durationPerImage: number = 3000
): Promise<string> => {
  return new Promise(async (resolve, reject) => {
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 1280;
      canvas.height = 720;
      const ctx = canvas.getContext('2d');
      if (!ctx) return reject("Canvas context failed");

      const stream = canvas.captureStream(30); // 30 FPS
      
      // Setup Audio
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const cleanBase64 = audioBase64.replace(/^data:audio\/\w+;base64,/, '');
      const rawAudioBytes = decode(cleanBase64);
      const audioBuffer = await decodeAudioDataPCM(rawAudioBytes, audioContext, 24000, 1);
      
      const audioSource = audioContext.createBufferSource();
      audioSource.buffer = audioBuffer;
      
      const destination = audioContext.createMediaStreamDestination();
      audioSource.connect(destination);
      
      // Mix Video and Audio streams
      const combinedStream = new MediaStream([
        ...stream.getVideoTracks(),
        ...destination.stream.getAudioTracks()
      ]);

      // Robust MimeType detection
      const possibleTypes = [
        'video/webm;codecs=vp9,opus',
        'video/webm;codecs=vp8,opus',
        'video/webm',
        'video/mp4'
      ];
      
      const mimeType = possibleTypes.find(t => MediaRecorder.isTypeSupported(t)) || 'video/webm';
        
      const recorder = new MediaRecorder(combinedStream, { mimeType });
      const chunks: Blob[] = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };
      
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: mimeType.includes(';') ? mimeType.split(';')[0] : mimeType });
        resolve(URL.createObjectURL(blob));
      };

      recorder.start();
      audioSource.start();

      // Render loop
      const imgObjects = await Promise.all(images.map(src => {
        return new Promise<HTMLImageElement>((res) => {
          const img = new Image();
          img.crossOrigin = "anonymous";
          img.src = src;
          img.onload = () => res(img);
          img.onerror = () => {
            console.warn("Failed to load image for video rendering, using empty canvas.");
            const emptyImg = new Image();
            res(emptyImg);
          };
        });
      }));

      const startTime = Date.now();
      const totalDuration = images.length * durationPerImage;

      const draw = () => {
        const elapsed = Date.now() - startTime;
        if (elapsed >= totalDuration) {
          if (recorder.state !== 'inactive') recorder.stop();
          audioSource.stop();
          audioContext.close();
          return;
        }

        const index = Math.floor(elapsed / durationPerImage);
        const progress = (elapsed % durationPerImage) / durationPerImage;
        
        ctx.fillStyle = 'black';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        const currentImg = imgObjects[index];
        if (currentImg && currentImg.complete && currentImg.naturalWidth !== 0) {
          ctx.globalAlpha = 1;
          ctx.drawImage(currentImg, 0, 0, canvas.width, canvas.height);
          
          if (progress > 0.8 && index < imgObjects.length - 1) {
            const nextImg = imgObjects[index + 1];
            if (nextImg && nextImg.complete && nextImg.naturalWidth !== 0) {
              ctx.globalAlpha = (progress - 0.8) * 5;
              ctx.drawImage(nextImg, 0, 0, canvas.width, canvas.height);
            }
          }
        }

        if (recorder.state === 'recording') {
            requestAnimationFrame(draw);
        }
      };

      draw();
    } catch (err) {
      reject(err);
    }
  });
};
