import React, { useEffect, useMemo, useRef, useState } from "react";

const lipstickPresets = [
  { name: "Rosewood", color: "#c44563" },
  { name: "Berry", color: "#a6384e" },
  { name: "Coral", color: "#e96473" },
  { name: "Brick", color: "#9d3d3d" },
  { name: "Wine", color: "#7a2f48" },
];

const blushPresets = [
  { name: "Soft Pink", color: "#f08ca6" },
  { name: "Peach", color: "#f7a079" },
  { name: "Rose", color: "#e16a83" },
  { name: "Mauve", color: "#cd739a" },
];

function hexToRgb(hex) {
  const normalized = hex.replace("#", "");
  return {
    r: Number.parseInt(normalized.slice(0, 2), 16),
    g: Number.parseInt(normalized.slice(2, 4), 16),
    b: Number.parseInt(normalized.slice(4, 6), 16),
  };
}

function drawOverlay(video, canvas, look) {
  if (!video || !canvas) return;

  const width = video.videoWidth;
  const height = video.videoHeight;
  if (!width || !height) return;

  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }

  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, width, height);

  // Mirror video for selfie-like UX.
  ctx.save();
  ctx.scale(-1, 1);
  ctx.translate(-width, 0);
  ctx.drawImage(video, 0, 0, width, height);
  ctx.restore();

  const lip = hexToRgb(look.lipColor);
  const blush = hexToRgb(look.blushColor);

  const lipCenterX = width * 0.5;
  const lipCenterY = height * look.lipY;
  const lipWidth = width * 0.12 * look.lipSize;
  const lipHeight = height * 0.046 * look.lipSize;

  ctx.save();
  ctx.globalCompositeOperation = "multiply";
  ctx.fillStyle = `rgba(${lip.r}, ${lip.g}, ${lip.b}, ${Math.min(0.78, look.lipIntensity)})`;

  ctx.beginPath();
  ctx.moveTo(lipCenterX - lipWidth, lipCenterY + 1);
  ctx.bezierCurveTo(
    lipCenterX - lipWidth * 0.55,
    lipCenterY - lipHeight,
    lipCenterX - lipWidth * 0.2,
    lipCenterY - lipHeight * 0.45,
    lipCenterX,
    lipCenterY - lipHeight * 0.12
  );
  ctx.bezierCurveTo(
    lipCenterX + lipWidth * 0.2,
    lipCenterY - lipHeight * 0.45,
    lipCenterX + lipWidth * 0.55,
    lipCenterY - lipHeight,
    lipCenterX + lipWidth,
    lipCenterY + 1
  );
  ctx.bezierCurveTo(
    lipCenterX + lipWidth * 0.35,
    lipCenterY + lipHeight * 0.56,
    lipCenterX - lipWidth * 0.35,
    lipCenterY + lipHeight * 0.56,
    lipCenterX - lipWidth,
    lipCenterY + 1
  );
  ctx.closePath();
  ctx.fill();

  ctx.globalCompositeOperation = "screen";
  ctx.fillStyle = `rgba(255,255,255,${Math.min(0.28, look.gloss)})`;
  ctx.beginPath();
  ctx.ellipse(lipCenterX, lipCenterY - lipHeight * 0.2, lipWidth * 0.5, lipHeight * 0.22, 0, 0, Math.PI * 2);
  ctx.fill();

  const leftCheekX = width * 0.34;
  const rightCheekX = width * 0.66;
  const cheekY = height * look.cheekY;
  const cheekRadiusX = width * 0.09 * look.cheekSize;
  const cheekRadiusY = height * 0.064 * look.cheekSize;

  ctx.globalCompositeOperation = "multiply";
  [
    { x: leftCheekX, rotation: -0.26 },
    { x: rightCheekX, rotation: 0.26 },
  ].forEach((cheek) => {
    const gradient = ctx.createRadialGradient(cheek.x, cheekY, 0, cheek.x, cheekY, cheekRadiusX * 1.05);
    gradient.addColorStop(0, `rgba(${blush.r}, ${blush.g}, ${blush.b}, ${Math.min(0.5, look.blushIntensity)})`);
    gradient.addColorStop(1, `rgba(${blush.r}, ${blush.g}, ${blush.b}, 0)`);

    ctx.beginPath();
    ctx.ellipse(cheek.x, cheekY, cheekRadiusX, cheekRadiusY, cheek.rotation, 0, Math.PI * 2);
    ctx.fillStyle = gradient;
    ctx.fill();
  });

  ctx.restore();
}

export default function TryOn() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const frameRef = useRef(null);

  const [cameraOn, setCameraOn] = useState(false);
  const [cameraError, setCameraError] = useState("");

  const [lipColor, setLipColor] = useState(lipstickPresets[0].color);
  const [blushColor, setBlushColor] = useState(blushPresets[0].color);
  const [lipIntensity, setLipIntensity] = useState(0.45);
  const [blushIntensity, setBlushIntensity] = useState(0.28);
  const [gloss, setGloss] = useState(0.22);
  const [lipY, setLipY] = useState(0.705);
  const [cheekY, setCheekY] = useState(0.56);
  const [lipSize, setLipSize] = useState(1);
  const [cheekSize, setCheekSize] = useState(1);

  const look = useMemo(
    () => ({
      lipColor,
      blushColor,
      lipIntensity,
      blushIntensity,
      gloss,
      lipY,
      cheekY,
      lipSize,
      cheekSize,
    }),
    [lipColor, blushColor, lipIntensity, blushIntensity, gloss, lipY, cheekY, lipSize, cheekSize]
  );

  const stopCamera = () => {
    if (frameRef.current) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    setCameraOn(false);
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const renderLoop = () => {
    drawOverlay(videoRef.current, canvasRef.current, look);
    frameRef.current = requestAnimationFrame(renderLoop);
  };

  useEffect(() => {
    if (!cameraOn) return;
    drawOverlay(videoRef.current, canvasRef.current, look);
  }, [look, cameraOn]);

  const startCamera = async () => {
    setCameraError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 960 }, height: { ideal: 720 } },
        audio: false,
      });

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      setCameraOn(true);
      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current);
      }
      frameRef.current = requestAnimationFrame(renderLoop);
    } catch (error) {
      setCameraError("Unable to access camera. Please allow camera permissions and use HTTPS or localhost.");
      stopCamera();
    }
  };

  return (
    <div className="rounded-3xl border border-rose-100 bg-white p-5 shadow-[0_15px_40px_rgba(224,151,143,0.12)] sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl text-stone-900">Live Camera Try-On Studio</h2>
          <p className="mt-1 text-sm text-stone-600">
            Real-time makeup simulation using your webcam. Start camera and tune lipstick and blush instantly.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {!cameraOn ? (
            <button
              type="button"
              onClick={startCamera}
              className="rounded-xl bg-rose-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-rose-600"
            >
              Start Camera
            </button>
          ) : (
            <button
              type="button"
              onClick={stopCamera}
              className="rounded-xl border border-rose-200 bg-white px-4 py-2 text-sm font-medium text-rose-700 transition hover:bg-rose-50"
            >
              Stop Camera
            </button>
          )}
        </div>
      </div>

      {cameraError && (
        <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">{cameraError}</div>
      )}

      <div className="mt-4 rounded-2xl border border-rose-100 bg-rose-50/40 p-3">
        <div className="relative overflow-hidden rounded-xl bg-stone-100">
          <video ref={videoRef} className="hidden" playsInline muted />
          <canvas ref={canvasRef} className="aspect-[4/3] w-full" />
          {!cameraOn && (
            <div className="absolute inset-0 grid place-items-center bg-stone-900/35 text-sm text-white">
              Camera is off. Click Start Camera to begin live try-on.
            </div>
          )}
        </div>
      </div>

      <div className="mt-5 grid gap-4 rounded-2xl border border-rose-100 bg-gradient-to-r from-rose-50 to-orange-50 p-4 sm:grid-cols-2">
        <div>
          <p className="text-sm font-medium text-stone-700">Lip Color</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {lipstickPresets.map((preset) => (
              <button
                key={preset.name}
                type="button"
                aria-label={`Select ${preset.name}`}
                className={`h-8 w-8 rounded-full border-2 ${lipColor === preset.color ? "border-stone-700" : "border-white"}`}
                style={{ backgroundColor: preset.color }}
                onClick={() => setLipColor(preset.color)}
              />
            ))}
          </div>
        </div>

        <div>
          <p className="text-sm font-medium text-stone-700">Blush Color</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {blushPresets.map((preset) => (
              <button
                key={preset.name}
                type="button"
                aria-label={`Select ${preset.name}`}
                className={`h-8 w-8 rounded-full border-2 ${blushColor === preset.color ? "border-stone-700" : "border-white"}`}
                style={{ backgroundColor: preset.color }}
                onClick={() => setBlushColor(preset.color)}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="mt-4 grid gap-4 rounded-2xl border border-rose-100 bg-white p-4 sm:grid-cols-2">
        <label className="text-sm font-medium text-stone-700">
          Lip Intensity
          <input type="range" min="0.2" max="0.8" step="0.05" value={lipIntensity} onChange={(e) => setLipIntensity(Number(e.target.value))} className="mt-2 w-full accent-rose-500" />
        </label>

        <label className="text-sm font-medium text-stone-700">
          Blush Intensity
          <input type="range" min="0.1" max="0.6" step="0.03" value={blushIntensity} onChange={(e) => setBlushIntensity(Number(e.target.value))} className="mt-2 w-full accent-rose-500" />
        </label>

        <label className="text-sm font-medium text-stone-700">
          Gloss
          <input type="range" min="0" max="0.5" step="0.02" value={gloss} onChange={(e) => setGloss(Number(e.target.value))} className="mt-2 w-full accent-rose-500" />
        </label>

        <label className="text-sm font-medium text-stone-700">
          Lip Position
          <input type="range" min="0.63" max="0.76" step="0.005" value={lipY} onChange={(e) => setLipY(Number(e.target.value))} className="mt-2 w-full accent-rose-500" />
        </label>

        <label className="text-sm font-medium text-stone-700">
          Cheek Position
          <input type="range" min="0.48" max="0.62" step="0.005" value={cheekY} onChange={(e) => setCheekY(Number(e.target.value))} className="mt-2 w-full accent-rose-500" />
        </label>

        <label className="text-sm font-medium text-stone-700">
          Lip Size
          <input type="range" min="0.8" max="1.25" step="0.02" value={lipSize} onChange={(e) => setLipSize(Number(e.target.value))} className="mt-2 w-full accent-rose-500" />
        </label>

        <label className="text-sm font-medium text-stone-700 sm:col-span-2">
          Cheek Size
          <input type="range" min="0.75" max="1.35" step="0.02" value={cheekSize} onChange={(e) => setCheekSize(Number(e.target.value))} className="mt-2 w-full accent-rose-500" />
        </label>
      </div>
    </div>
  );
}
