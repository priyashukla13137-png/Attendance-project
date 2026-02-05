import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Camera, MapPin, CheckCircle, RefreshCw } from 'lucide-react';

const Attendance = () => {
    const [step, setStep] = useState(1); // 1: Camera, 2: Location, 3: Success
    const [photo, setPhoto] = useState(null);
    const [location, setLocation] = useState(null);
    const [loading, setLoading] = useState(false);
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const navigate = useNavigate();

    useEffect(() => {
        if (step === 1) startCamera();
    }, [step]);

    const startCamera = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: true });
            if (videoRef.current) videoRef.current.srcObject = stream;
        } catch (err) {
            alert("Camera access denied or not available");
        }
    };

    const capturePhoto = () => {
        const context = canvasRef.current.getContext('2d');
        context.drawImage(videoRef.current, 0, 0, 640, 480);
        const data = canvasRef.current.toDataURL('image/jpeg');
        setPhoto(data);

        // Stop camera
        const stream = videoRef.current.srcObject;
        const tracks = stream.getTracks();
        tracks.forEach(track => track.stop());

        setStep(2);
        getLocation();
    };

    const getLocation = () => {
        if (!navigator.geolocation) {
            alert("Geolocation not supported");
            return;
        }
        navigator.geolocation.getCurrentPosition(
            (pos) => setLocation({
                lat: parseFloat(pos.coords.latitude.toFixed(6)),
                lon: parseFloat(pos.coords.longitude.toFixed(6))
            }),
            (err) => alert("Location access denied")
        );
    };

    const submitAttendance = async () => {
        setLoading(true);
        try {
            const blob = await (await fetch(photo)).blob();
            const formData = new FormData();
            formData.append('selfie', blob, 'selfie.jpg');
            formData.append('latitude', location.lat);
            formData.append('longitude', location.lon);
            formData.append('status', 'Present');

            await axios.post('http://localhost:8000/api/attendance/', formData);
            setStep(3);
        } catch (err) {
            console.error(err);
            let errorMsg = "Failed to mark attendance";

            if (err.response?.data && typeof err.response.data === 'object') {
                errorMsg = Object.entries(err.response.data)
                    .map(([key, msgs]) => `${key}: ${Array.isArray(msgs) ? msgs.join(', ') : msgs}`)
                    .join('\n');
            } else if (err.response?.status >= 500) {
                errorMsg = "Server error. Please try again later.";
            }

            alert(errorMsg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
            <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-2xl text-center">
                {step === 1 && (
                    <div className="space-y-6">
                        <h2 className="text-2xl font-bold flex items-center justify-center gap-2">
                            <Camera className="text-primary-600" /> Step 1: Take a Selfie
                        </h2>
                        <div className="relative rounded-xl overflow-hidden bg-black aspect-video">
                            <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
                            <canvas ref={canvasRef} width="640" height="480" className="hidden" />
                        </div>
                        <button
                            onClick={capturePhoto}
                            className="px-8 py-3 bg-primary-600 text-white rounded-full font-bold hover:bg-primary-700 transition"
                        >
                            Capture Selfie
                        </button>
                    </div>
                )}

                {step === 2 && (
                    <div className="space-y-6">
                        <h2 className="text-2xl font-bold flex items-center justify-center gap-2">
                            <MapPin className="text-primary-600" /> Step 2: Confirm Location
                        </h2>
                        <div className="p-6 bg-primary-50 rounded-xl">
                            <img src={photo} alt="Preview" className="w-48 h-48 mx-auto rounded-full object-cover mb-4 border-4 border-white shadow-md" />
                            {location ? (
                                <div className="text-gray-700 space-y-1">
                                    <p className="font-semibold text-green-600">Location Accessed!</p>
                                    <p className="text-sm">Lat: {location.lat.toFixed(4)}, Lon: {location.lon.toFixed(4)}</p>
                                </div>
                            ) : (
                                <p className="text-orange-500 flex items-center justify-center gap-2 anim-pulse">
                                    <RefreshCw className="animate-spin" /> Fetching Location...
                                </p>
                            )}
                        </div>
                        <button
                            disabled={!location || loading}
                            onClick={submitAttendance}
                            className="w-full py-4 bg-green-600 text-white rounded-xl font-bold hover:bg-green-700 disabled:opacity-50 transition"
                        >
                            {loading ? 'Submitting...' : 'Mark My Attendance'}
                        </button>
                    </div>
                )}

                {step === 3 && (
                    <div className="space-y-6 py-10">
                        <div className="flex justify-center">
                            <div className="p-6 bg-green-100 rounded-full">
                                <CheckCircle className="w-16 h-16 text-green-600" />
                            </div>
                        </div>
                        <h2 className="text-3xl font-bold text-gray-800">Done!</h2>
                        <p className="text-gray-600 text-lg">Your attendance has been marked successfully.</p>
                        <button
                            onClick={() => navigate('/')}
                            className="px-8 py-3 bg-primary-600 text-white rounded-full font-bold hover:bg-primary-700 transition"
                        >
                            Go to Dashboard
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Attendance;
